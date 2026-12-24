//! F2: the four arms of `engine/kernel/briefs/REASON.md` part 6.1 and arm (e) of its part 6.2, each with its exact
//! reverse pass, on F1's recipe
//! ([`crate::train`]) at GoldWorm's width: 192 numbers a position, 4 heads, a feed-forward of 768, the byte table tied
//! to the output.
//!
//! # A write
//!
//! GoldWorm v6 has 12 writes to its stream (REASON.md part 2): 6 attention and 6 feed-forward, each read through its
//! own layer norm and added to the stream. **A write here is one of those two sublayers**, unchanged:
//! an attention write is `x ← x + P · attn(LN(x))` (`LN`'s weight and bias, the query-key-value table of 576 × 192
//! and the projection of 192 × 192: 147,840 numbers); a feed-forward write is `x ← x + P · gelu(F · LN(x))` (`LN`,
//! `F` of 768 × 192, `P` of 192 × 768: 295,296 numbers). So 15 writes is one definition across the arms:
//!
//! - **A frame is five writes: attention, feed-forward, attention, feed-forward, attention** (`FRAME`), and 15
//!   writes are three frames, `A F A F A | A F A F A | A F A F A`: 9 attention and 6 feed-forward writes.
//! - **(a) the beat** ([`Arm::Beat`]): five weight sets, write `k` uses set `k mod 5`, so each set is used once a
//!   frame, three times in all. The stream is three groups of 64 (numbers 0..63, 64..127, 128..191). At each frame's
//!   close (after writes 4, 9 and 14) the groups turn one place as `reason.rs`'s `r_step` turns them at `j = 4`:
//!   group 0's numbers go to group 1, 1's to 2, 2's to 0; and group `g` (the place it lands in) is multiplied by a
//!   learned scale `s_g`, three numbers in all, starting at 1. Three turns are the identity, so the read-out after
//!   write 14 sees the groups in their first order. The position table has 64 columns and is written into the
//!   common part: position `p` adds the same 64 numbers `wpe[p]` to each of the three groups.
//! - **(b) plain** ([`Arm::Plain`]): 15 weight sets, one a write, in the same order of kinds; no turn, no groups,
//!   no scale; the position table has 192 columns, as v6's. Its write weights are three times (a)'s exactly.
//! - **(c) the paper's arm** ([`Arm::Paper`]): (b), with a block taken as an attention write and the feed-forward
//!   write after it (writes 0-1, 2-3, 5-6, 7-8, 10-11, 12-13: six blocks; writes 4, 9 and 14 are not in a block),
//!   and between the two writes of block `l` the stream is rotated in place (Abu Ayyash, arXiv 2604.14430): in
//!   stripe `i` (numbers `64 i .. 64 i + 63`) each pair `(64 i + 2 j, 64 i + 2 j + 1)` turns by `theta_l + i 2 pi / 3`,
//!   `theta_l` learned from the ramp `(l + 1) pi / (2 L)`, `L = 6`. The stream is written over, not added to.
//! - **(d)** ([`Arm::BeatRamp`]): (a), with (c)'s rotation and ramp at the same six places (the angles are not
//!   shared across frames: the ramp is over depth).
//! - **(e) the sharing without the turn** ([`Arm::Shared`], REASON.md part 6.2): (a) with the groups left in place
//!   at each frame's close. The five shared weight sets, the position table in the common part and the three scales
//!   stay: after writes 4, 9 and 14 each group is multiplied by its own scale, `x[g] <- s_g x[g]`, with no
//!   permutation. Its tensors are (a)'s, in (a)'s order, so for one seed it starts from (a)'s weights, tensor for
//!   tensor, and sees (a)'s windows: the turn is the one thing removed.
//! - **(f) a read at each frame's close** ([`Arm::Frame`], REASON.md part 6.2): (a) with a position holding a beat
//!   of three symbols. At the close of frame `f` (after write 4, 9, 14), after the turn and the scales, the
//!   read-out (the final norm and the tied symbol table, the same at each close) predicts the next symbol, and for
//!   `f` = 0 and 1 that symbol's row of the symbol table is then added to the stream as it stands. A position's
//!   stream starts on its own first symbol in place, the symbol before it turned one place and the one before that
//!   turned two (the turn of a close, without the scales), and the position clock. Its tensors are (a)'s: 1,100,035
//!   numbers. It runs on the read path ([`Net::forward_reads`]), whose table of reads `[4, 9, 14]` is (f) and `[14]`
//!   is (a) itself: a table of reads is the one thing a later arm of this kind changes.
//!
//! Every arm starts as the script starts v6: layer norms 1 and 0, every table normal with spread 0.02, and each
//! write's projection `P` with `0.02 / sqrt(15)`, `sqrt` of the count of writes into the stream as v6's
//! `0.02 / sqrt(12)` is. Weight decay is on the tables (`wte`, `wpe`, the query-key-value tables, `F`, `P`), not on
//! the layer norms, the scales or the angles. [`Arm::V6`] is v6's own shape (12 writes `A F` six times, no sharing,
//! the 192-column position table) and is there for one test: on the same weights it equals RATCHET's engine.
//!
//! # The reverse pass of a shared write through a turn
//!
//! Write the stream after write `k` as `x_(k+1) = C_k (x_k + f_(s(k))(x_k))`, `f_s` the write of weight set `s`,
//! `C_k` the frame's close (the turn with the scales after writes 4, 9, 14; a rotation inside a block in (c) and
//! (d); the identity elsewhere). The turn is `x'[g'] = s_(g') x[g]`, `g' = g + 1 mod 3`: a permutation of the 192
//! numbers followed by a diagonal. Its reverse pass is the transpose: the diagonal (itself), then the inverse
//! permutation, `dx[g] = s_(g') dx'[g']`; and `d s_(g') = sum over positions and the group's 64 numbers of
//! dx'[g'] · x[g]`; (e)'s close is the diagonal alone, `dx[g] = s_g dx'[g]` and `d s_g = sum dx'[g] · x[g]`. No
//! number is lost or doubled: the permutation's transpose is its inverse. The rotation's reverse
//! pass is its transpose, the rotation by minus the angle, and `d theta_l = sum (dx'_(2j+1) x'_(2j) - dx'_(2j) x'_(2j+1))`
//! over the pairs and positions, `x'` the rotated stream. A weight `w` of set `s` enters the loss at each of its three
//! uses `k = s, s + 5, s + 10`, so by the chain rule `dL/dw = sum over its uses of the gradient of that use`: the
//! reverse pass walks writes 14 down to 0, applying `C_k`'s transpose and then write `k`'s own reverse pass, and
//! adds each use's weight gradient into the one tensor of set `s`. The common position table's gradient is likewise
//! the sum over the three groups: `d wpe[p][i] = dx_0[p][i] + dx_0[p][64 + i] + dx_0[p][128 + i]`. Every arm's
//! gradient is checked against central differences along random directions (`tests/gradient.rs`).

use crate::rng::SplitMix64;
use crate::train::{Model, T};

#[cfg(any(
    all(feature = "d24", any(feature = "d36", feature = "d48", feature = "d96")),
    all(feature = "d36", any(feature = "d48", feature = "d96")),
    all(feature = "d48", feature = "d96")
))]
compile_error!("one width feature at a time: d24, d36, d48 or d96");

/// The stream's width: 192 in the default build; KA's width switch (REASON.md part 6.3, row KA) cuts it to 24, 36,
/// 48 or 96 by the cargo feature `d24`, `d36`, `d48` or `d96`, each of which turns on `narrow`. The default build
/// has none of them and is the build every pin was made on.
pub const D: usize = if cfg!(feature = "d24") {
    24
} else if cfg!(feature = "d36") {
    36
} else if cfg!(feature = "d48") {
    48
} else if cfg!(feature = "d96") {
    96
} else {
    192
};
pub const NH: usize = 4;
pub const HD: usize = D / NH;
/// The feed-forward's width, `4 D`: 768 in the default build.
pub const FF: usize = 4 * D;
pub const V: usize = 256;
pub const CTX: usize = 256;
/// A group's width.
pub const G: usize = D / 3;
/// The layer norms' epsilon, the engine's.
const EPS: f32 = 1e-5;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Attn,
    Ffn,
}

/// A frame of five writes.
pub const FRAME: [Kind; 5] = [Kind::Attn, Kind::Ffn, Kind::Attn, Kind::Ffn, Kind::Attn];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Arm {
    /// (a)
    Beat,
    /// (b)
    Plain,
    /// (c)
    Paper,
    /// (d)
    BeatRamp,
    /// (e)
    Shared,
    /// (f), a read at each frame's close
    Frame,
    /// v6's own shape, for the test against RATCHET's engine.
    V6,
}

impl Arm {
    pub fn parse(s: &str) -> Arm {
        match s {
            "a" | "beat" => Arm::Beat,
            "b" | "plain" => Arm::Plain,
            "c" | "paper" => Arm::Paper,
            "d" | "beat_ramp" => Arm::BeatRamp,
            "e" | "shared" => Arm::Shared,
            "f" | "frame" => Arm::Frame,
            "v6" => Arm::V6,
            _ => panic!("unknown arm {s}: a, b, c, d, e, f or v6"),
        }
    }
    pub fn tag(self) -> &'static str {
        match self {
            Arm::Beat => "a",
            Arm::Plain => "b",
            Arm::Paper => "c",
            Arm::BeatRamp => "d",
            Arm::Shared => "e",
            Arm::Frame => "f",
            Arm::V6 => "v6",
        }
    }
}

/// An arm's wiring.
#[derive(Clone, Debug)]
pub struct Shape {
    pub kinds: Vec<Kind>,
    /// The weight set write `k` uses.
    pub set: Vec<usize>,
    pub n_sets: usize,
    /// The turn with the scales after write `k`.
    pub turn_after: Vec<bool>,
    /// The scales in place, no turn, after write `k` (arm (e)).
    pub scale_after: Vec<bool>,
    /// The rotation of block `l` after write `k`.
    pub rot_after: Vec<Option<usize>>,
    pub n_rot: usize,
    /// The position table written into the common part (64 columns).
    pub common_pos: bool,
    /// The writes after which a read happens, rising, the last the last write: `[14]` for every arm but (f), whose
    /// table is `[4, 9, 14]`. With `R` reads a position holds `R` symbols.
    pub reads: Vec<usize>,
}

impl Shape {
    pub fn of(arm: Arm) -> Shape {
        if arm == Arm::V6 {
            let kinds: Vec<Kind> = (0..12).map(|k| if k % 2 == 0 { Kind::Attn } else { Kind::Ffn }).collect();
            return Shape {
                set: (0..12).collect(),
                n_sets: 12,
                turn_after: vec![false; 12],
                scale_after: vec![false; 12],
                rot_after: vec![None; 12],
                n_rot: 0,
                common_pos: false,
                reads: vec![11],
                kinds,
            };
        }
        let kinds: Vec<Kind> = (0..15).map(|k| FRAME[k % 5]).collect();
        let shared = matches!(arm, Arm::Beat | Arm::BeatRamp | Arm::Shared | Arm::Frame);
        let turn = matches!(arm, Arm::Beat | Arm::BeatRamp | Arm::Frame);
        let rot = matches!(arm, Arm::Paper | Arm::BeatRamp);
        Shape {
            set: (0..15).map(|k| if shared { k % 5 } else { k }).collect(),
            n_sets: if shared { 5 } else { 15 },
            turn_after: (0..15).map(|k| turn && k % 5 == 4).collect(),
            scale_after: (0..15).map(|k| arm == Arm::Shared && k % 5 == 4).collect(),
            rot_after: (0..15)
                .map(|k| if rot && (k % 5 == 0 || k % 5 == 2) { Some(2 * (k / 5) + (k % 5) / 2) } else { None })
                .collect(),
            n_rot: if rot { 6 } else { 0 },
            common_pos: shared,
            reads: if arm == Arm::Frame { vec![4, 9, 14] } else { vec![14] },
            kinds,
        }
    }
    /// The turns a row takes when it is added after write `k`: the closes after write `k` that turn, modulo 3.
    /// A row added before write 0 (`k` = `None`) takes every close's turn.
    pub fn turns_after(&self, k: Option<usize>) -> usize {
        let from = k.map_or(0, |k| k + 1);
        (from..self.n_writes()).filter(|&j| self.turn_after[j]).count() % 3
    }
    pub fn n_writes(&self) -> usize {
        self.kinds.len()
    }
    /// The kind of weight set `s` (the kind of its first use).
    pub fn set_kind(&self, s: usize) -> Kind {
        self.kinds[self.set.iter().position(|&x| x == s).unwrap()]
    }
    pub fn has_turn(&self) -> bool {
        self.turn_after.iter().any(|&t| t)
    }
    /// Whether the arm has the three group scales: it turns, or it scales in place.
    pub fn has_scales(&self) -> bool {
        self.has_turn() || self.scale_after.iter().any(|&t| t)
    }
}

/// Tensor indices: 0 `wte`, 1 `wpe`, then four a set (`ln.w`, `ln.b`, the first table, the projection), then
/// `ln_f.w`, `ln_f.b`, then the scales (3) if the arm has them, then the angles if it rotates.
#[derive(Clone, Copy, Debug)]
pub struct Layout {
    pub sets: usize,
    pub lnf: usize,
    pub scales: Option<usize>,
    pub theta: Option<usize>,
    pub n: usize,
}

impl Layout {
    pub fn of(sh: &Shape) -> Layout {
        let lnf = 2 + 4 * sh.n_sets;
        let mut n = lnf + 2;
        let scales = if sh.has_scales() {
            n += 1;
            Some(n - 1)
        } else {
            None
        };
        let theta = if sh.n_rot > 0 {
            n += 1;
            Some(n - 1)
        } else {
            None
        };
        Layout { sets: 2, lnf, scales, theta, n }
    }
    pub fn set(&self, s: usize) -> usize {
        self.sets + 4 * s
    }
}

/// The names, lengths, decay flags and starting spreads of an arm's tensors.
pub fn tensors(arm: Arm) -> Vec<(String, usize, bool, f64)> {
    let sh = Shape::of(arm);
    let res = 0.02 / (sh.n_writes() as f64).sqrt();
    let mut v = vec![
        ("wte".to_string(), V * D, true, 0.02),
        ("wpe".to_string(), CTX * if sh.common_pos { G } else { D }, true, 0.02),
    ];
    for s in 0..sh.n_sets {
        match sh.set_kind(s) {
            Kind::Attn => {
                v.push((format!("set{s}.attn.ln.weight"), D, false, 1.0));
                v.push((format!("set{s}.attn.ln.bias"), D, false, 0.0));
                v.push((format!("set{s}.attn.qkv"), 3 * D * D, true, 0.02));
                v.push((format!("set{s}.attn.proj"), D * D, true, res));
            }
            Kind::Ffn => {
                v.push((format!("set{s}.mlp.ln.weight"), D, false, 1.0));
                v.push((format!("set{s}.mlp.ln.bias"), D, false, 0.0));
                v.push((format!("set{s}.mlp.fc"), FF * D, true, 0.02));
                v.push((format!("set{s}.mlp.proj"), D * FF, true, res));
            }
        }
    }
    v.push(("ln_f.weight".to_string(), D, false, 1.0));
    v.push(("ln_f.bias".to_string(), D, false, 0.0));
    if sh.has_scales() {
        v.push(("group_scale".to_string(), 3, false, 1.0));
    }
    if sh.n_rot > 0 {
        v.push(("theta".to_string(), sh.n_rot, false, 0.0));
    }
    v
}

/// The paper's ramp: block `l` of `L` starts at `(l + 1) pi / (2 L)`.
pub fn ramp(l: usize, n: usize) -> f32 {
    ((l + 1) as f64 * std::f64::consts::PI / (2.0 * n as f64)) as f32
}

// ---------------------------------------------------------------- the primitives

#[inline(always)]
fn acc16(acc: &mut [f32; 16], d: f32, b: &[f32]) {
    for i in 0..16 {
        acc[i] += d * b[i];
    }
}

/// `c[a][..] += sum_b A(a, b) · bm[b][..]`, `c` of `na × w`, `bm` of `nb × w`, `A(a, b) = am[a · sa + b · sb]`.
/// Four rows of `c` and 32 of its columns a tile (16 for the last when `w % 32 = 16`), held in accumulators of 16
/// through the sum over `b` in order; `na % 4 = 0`, `w % 16 = 0`.
#[allow(clippy::too_many_arguments)]
fn gemm(c: &mut [f32], am: &[f32], sa: usize, sb: usize, bm: &[f32], na: usize, nb: usize, w: usize) {
    #[cfg(not(feature = "narrow"))]
    assert!(na % 4 == 0 && w % 16 == 0 && nb > 0);
    // a narrow width (KA) has tables whose rows are not a multiple of 16: the columns past the last whole 16 are
    // summed one by one, over `b` in order, as the tiles sum each of theirs
    #[cfg(feature = "narrow")]
    assert!(na % 4 == 0 && nb > 0);
    #[cfg(feature = "narrow")]
    MADDS.with(|m| m.set(m.get() + (na * nb * w) as u64));
    let wt = w - w % 16;
    assert!(am.len() > (na - 1) * sa + (nb - 1) * sb && bm.len() >= nb * w && c.len() >= na * w);
    // SAFETY (both `get_unchecked`): the largest index read is (na - 1) sa + (nb - 1) sb, asserted inside `am`
    let a4 = |a0: usize, o: usize| unsafe {
        [
            *am.get_unchecked(a0 * sa + o),
            *am.get_unchecked((a0 + 1) * sa + o),
            *am.get_unchecked((a0 + 2) * sa + o),
            *am.get_unchecked((a0 + 3) * sa + o),
        ]
    };
    for a0 in (0..na).step_by(4) {
        let mut c0 = 0;
        while c0 + 32 <= wt {
            let mut acc = [[0f32; 16]; 8];
            for b in 0..nb {
                let (b0, b1) = bm[b * w + c0..b * w + c0 + 32].split_at(16);
                let d = a4(a0, b * sb);
                let [x0, x1, x2, x3, x4, x5, x6, x7] = &mut acc;
                acc16(x0, d[0], b0);
                acc16(x1, d[0], b1);
                acc16(x2, d[1], b0);
                acc16(x3, d[1], b1);
                acc16(x4, d[2], b0);
                acc16(x5, d[2], b1);
                acc16(x6, d[3], b0);
                acc16(x7, d[3], b1);
            }
            for q in 0..4 {
                let r = &mut c[(a0 + q) * w + c0..(a0 + q) * w + c0 + 32];
                for i in 0..16 {
                    r[i] += acc[2 * q][i];
                    r[16 + i] += acc[2 * q + 1][i];
                }
            }
            c0 += 32;
        }
        if c0 < wt {
            let mut acc = [[0f32; 16]; 4];
            for b in 0..nb {
                let b0 = &bm[b * w + c0..b * w + c0 + 16];
                let d = a4(a0, b * sb);
                let [x0, x1, x2, x3] = &mut acc;
                acc16(x0, d[0], b0);
                acc16(x1, d[1], b0);
                acc16(x2, d[2], b0);
                acc16(x3, d[3], b0);
            }
            for q in 0..4 {
                let r = &mut c[(a0 + q) * w + c0..(a0 + q) * w + c0 + 16];
                for i in 0..16 {
                    r[i] += acc[q][i];
                }
            }
        }
        #[cfg(feature = "narrow")]
        for q in 0..4 {
            for col in wt..w {
                let mut acc = 0f32;
                for b in 0..nb {
                    acc += am[(a0 + q) * sa + b * sb] * bm[b * w + col];
                }
                c[(a0 + q) * w + col] += acc;
            }
        }
    }
}

#[cfg(feature = "narrow")]
thread_local! {
    /// KA: the multiply-adds the matrix products of this thread have made (`gemm`'s `na nb w`).
    static MADDS: std::cell::Cell<u64> = const { std::cell::Cell::new(0) };
}

/// KA: the multiply-adds the matrix products of this thread have made since the last call, and the count set to 0.
#[cfg(feature = "narrow")]
pub fn madds_take() -> u64 {
    MADDS.with(|m| m.replace(0))
}

/// `y[r][j] = x[r] · w[j]` (`x` of `t × k`, `w` of `n × k`), through `wt`, `w` transposed (`k × n`).
fn mm_nt(x: &[f32], wt: &[f32], y: &mut [f32], t: usize, k: usize, n: usize) {
    y[..t * n].iter_mut().for_each(|v| *v = 0.0);
    gemm(y, x, k, 1, wt, t, k, n);
}

/// `dx[r] += sum_j dy[r][j] w[j]` and `dw[j] += sum_r dy[r][j] x[r]`, `w` of `n × k`.
#[allow(clippy::too_many_arguments)]
fn mm_back(dy: &[f32], x: &[f32], w: &[f32], dx: Option<&mut [f32]>, dw: &mut [f32], t: usize, k: usize, n: usize) {
    if let Some(dx) = dx {
        gemm(dx, dy, n, 1, w, t, n, k);
    }
    gemm(dw, dy, 1, n, x, n, t, k);
}

/// `w` of `rows × cols`, transposed.
fn transpose(w: &[f32], rows: usize, cols: usize) -> Vec<f32> {
    let mut o = vec![0f32; w.len()];
    for i in 0..rows {
        for j in 0..cols {
            o[j * rows + i] = w[i * cols + j];
        }
    }
    o
}

fn layer_norm(x: &[f32], w: &[f32], b: &[f32], n: &mut [f32], out: &mut [f32]) -> f32 {
    let mut mu = 0f32;
    for v in x {
        mu += *v;
    }
    mu /= D as f32;
    let mut var = 0f32;
    for v in x {
        var += (*v - mu) * (*v - mu);
    }
    var /= D as f32;
    let r = 1.0 / (var + EPS).sqrt();
    for i in 0..D {
        n[i] = (x[i] - mu) * r;
        out[i] = n[i] * w[i] + b[i];
    }
    r
}

/// Adds `d x` into `dx`, and the weight and bias gradients.
fn layer_norm_back(dout: &[f32], n: &[f32], r: f32, w: &[f32], gw: &mut [f32], gb: &mut [f32], dx: &mut [f32]) {
    let mut m1 = 0f32;
    let mut m2 = 0f32;
    for i in 0..D {
        gw[i] += dout[i] * n[i];
        gb[i] += dout[i];
        let dn = dout[i] * w[i];
        m1 += dn;
        m2 += dn * n[i];
    }
    m1 /= D as f32;
    m2 /= D as f32;
    for i in 0..D {
        dx[i] += r * (dout[i] * w[i] - m1 - n[i] * m2);
    }
}

const GC: f32 = 0.797_884_560_802_865_4;

#[inline(always)]
fn gelu(a: f32) -> f32 {
    0.5 * a * (1.0 + (GC * (a + 0.044715 * a * a * a)).tanh())
}

#[inline(always)]
fn gelu_d(a: f32) -> f32 {
    let th = (GC * (a + 0.044715 * a * a * a)).tanh();
    0.5 * (1.0 + th) + 0.5 * a * (1.0 - th * th) * GC * (1.0 + 3.0 * 0.044715 * a * a)
}

/// The angle of stripe `i` in a block whose angle is `theta`.
#[inline]
fn stripe_angle(theta: f32, i: usize) -> f32 {
    theta + (i as f32) * (2.0 * std::f32::consts::PI / 3.0)
}

/// What one write keeps for its reverse pass.
struct WriteActs {
    n: Vec<f32>,
    r: Vec<f32>,
    h: Vec<f32>,
    /// attention: q, k, v (`t × 3D`); feed-forward: the pre-activation (`t × FF`)
    a: Vec<f32>,
    /// attention: the weights (`NH × t × t`); feed-forward: gelu of `a`
    b: Vec<f32>,
    /// attention: the heads' output (`t × D`)
    o: Vec<f32>,
}

/// An arm's model: its tensors, and what the last forward pass kept.
pub struct Net {
    pub arm: Arm,
    pub shape: Shape,
    pub lay: Layout,
    pub w: Vec<Vec<f32>>,
    /// the tables the forward pass multiplies by, transposed; formed again by [`Net::sync`] after any write to `w`
    wt: Vec<Vec<f32>>,
    names: Vec<String>,
    decay: Vec<bool>,
    t: usize,
    tokens: Vec<u8>,
    /// the stream before write `k` (`k = 0 ..= n_writes`; the last is the stream the read-out sees)
    xs: Vec<Vec<f32>>,
    /// the stream after write `k`, before its close
    mid: Vec<Vec<f32>>,
    acts: Vec<WriteActs>,
    nf: Vec<f32>,
    rf: Vec<f32>,
    hf: Vec<f32>,
    /// the softmax of the logits
    prob: Vec<f32>,
    // one head's scratch: q, k^T, v, scores, output, v^T, k, and its three gradients
    hq: Vec<f32>,
    hkt: Vec<f32>,
    hv: Vec<f32>,
    hs: Vec<f32>,
    ho: Vec<f32>,
    hvt: Vec<f32>,
    hk: Vec<f32>,
    h3: Vec<f32>,
    /// The read path ([`Net::forward_reads`]): set for (f) and for a net given a table by [`Net::with_reads`].
    read_path: bool,
    /// The read path's window of symbols, its count of positions (a multiple of 16) and of positions that hold a
    /// symbol.
    syms: Vec<u8>,
    n_pos: usize,
    n_real: usize,
    /// For each read: the final norm's normalized rows, reciprocal deviations and outputs, and the probabilities.
    rnf: Vec<Vec<f32>>,
    rrf: Vec<Vec<f32>>,
    rhf: Vec<Vec<f32>>,
    rprob: Vec<Vec<f32>>,
    /// KA (REASON.md part 6.3, row KA): a table's natural-log probabilities added to the read path's logits before
    /// the soft-max, `(n - 1) x V` for a window of `n` symbols, row `j - 1` for the prediction of symbol `j`; empty
    /// (the default) adds nothing and leaves every operation of the read path as it was. With it set, each
    /// prediction's soft-max is formed in f64 on `z + b`, its probabilities kept in f32 for the reverse pass (the
    /// soft-max of the sum less the one-hot), and its nats in [`Net::pred_nats`].
    pub bias: Vec<f64>,
    /// With [`Net::bias`] set: the nats of each prediction of the last forward pass, index `j - 1`.
    pub pred_nats: Vec<f64>,
}

/// Head `hh`'s query (`t × HD`), key transposed (`HD × t`) and value (`t × HD`) from the `t × 3D` table.
fn split_head(qkv: &[f32], hh: usize, t: usize, q: &mut [f32], kt: &mut [f32], v: &mut [f32]) {
    for p in 0..t {
        let r = &qkv[p * 3 * D..(p + 1) * 3 * D];
        q[p * HD..(p + 1) * HD].copy_from_slice(&r[hh * HD..(hh + 1) * HD]);
        v[p * HD..(p + 1) * HD].copy_from_slice(&r[2 * D + hh * HD..2 * D + (hh + 1) * HD]);
        for i in 0..HD {
            kt[i * t + p] = r[D + hh * HD + i];
        }
    }
}

impl Net {
    /// An arm at its start, drawn from `rng` in the tensors' order (tensors at 1 or 0, the scales at 1 and the
    /// angles on the ramp draw nothing).
    pub fn new(arm: Arm, rng: &mut SplitMix64) -> Net {
        let shape = Shape::of(arm);
        let lay = Layout::of(&shape);
        let spec = tensors(arm);
        let mut w = Vec::with_capacity(spec.len());
        for (name, len, _, sd) in &spec {
            let v: Vec<f32> = if name.ends_with("ln.weight") || name == "ln_f.weight" || name == "group_scale" {
                vec![1.0; *len]
            } else if name.ends_with("bias") {
                vec![0.0; *len]
            } else if name == "theta" {
                (0..*len).map(|l| ramp(l, *len)).collect()
            } else {
                (0..*len).map(|_| (rng.normal() * sd) as f32).collect()
            };
            w.push(v);
        }
        assert_eq!(w.len(), lay.n);
        let nw = shape.n_writes();
        let z = |n: usize| vec![0f32; n];
        let acts = shape
            .kinds
            .iter()
            .map(|k| match k {
                Kind::Attn => WriteActs { n: z(T * D), r: z(T), h: z(T * D), a: z(T * 3 * D), b: z(NH * T * T), o: z(T * D) },
                Kind::Ffn => WriteActs { n: z(T * D), r: z(T), h: z(T * D), a: z(T * FF), b: z(T * FF), o: Vec::new() },
            })
            .collect();
        let mut net = Net {
            arm,
            names: spec.iter().map(|s| s.0.clone()).collect(),
            decay: spec.iter().map(|s| s.2).collect(),
            shape,
            lay,
            w,
            wt: Vec::new(),
            t: T,
            tokens: vec![0u8; T],
            xs: (0..=nw).map(|_| z(T * D)).collect(),
            mid: (0..nw).map(|_| z(T * D)).collect(),
            acts,
            nf: z(T * D),
            rf: z(T),
            hf: z(T * D),
            prob: z(T * V),
            hq: z(T * HD),
            hkt: z(T * HD),
            hv: z(T * HD),
            hs: z(T * T),
            ho: z(T * HD),
            hvt: z(T * HD),
            hk: z(T * HD),
            h3: z(3 * T * HD),
            read_path: false,
            syms: Vec::new(),
            n_pos: 0,
            n_real: 0,
            rnf: Vec::new(),
            rrf: Vec::new(),
            rhf: Vec::new(),
            rprob: Vec::new(),
            bias: Vec::new(),
            pred_nats: Vec::new(),
        };
        net.sync();
        if arm == Arm::Frame {
            let reads = net.shape.reads.clone();
            net.set_reads(reads);
        }
        net
    }

    /// An arm at its start, drawn as [`Net::new`] draws it, run on the read path with the table `reads`: the writes
    /// after which a read happens. `[14]` on (a) is (a) itself; `[4, 9, 14]` on (a) is (f).
    pub fn with_reads(arm: Arm, rng: &mut SplitMix64, reads: Vec<usize>) -> Net {
        let mut n = Net::new(arm, rng);
        n.set_reads(reads);
        n
    }

    fn set_reads(&mut self, reads: Vec<usize>) {
        let nw = self.shape.n_writes();
        assert!(!reads.is_empty() && reads.windows(2).all(|w| w[0] < w[1]), "a read table rises: {reads:?}");
        assert_eq!(*reads.last().unwrap(), nw - 1, "the last read is after the last write: {reads:?}");
        assert!(reads.iter().all(|&k| self.shape.rot_after[k].is_none()), "a read after a rotation is refused");
        let r = reads.len();
        let z = |n: usize| vec![0f32; n];
        self.rnf = (0..r).map(|_| z(T * D)).collect();
        self.rrf = (0..r).map(|_| z(T)).collect();
        self.rhf = (0..r).map(|_| z(T * D)).collect();
        self.rprob = (0..r).map(|_| z(T * V)).collect();
        self.shape.reads = reads;
        self.read_path = true;
    }

    /// Whether the net runs on the read path.
    pub fn on_read_path(&self) -> bool {
        self.read_path
    }

    /// The symbols of a training window: `R T + 1` on the read path (385 for (f)), `T + 1` otherwise.
    pub fn window_len(&self) -> usize {
        if self.read_path {
            self.shape.reads.len() * T + 1
        } else {
            T + 1
        }
    }

    /// Forms the transposed tables again from `w`.
    pub fn sync(&mut self) {
        let mut wt = vec![transpose(&self.w[0], V, D)];
        wt.push(Vec::new());
        for s in 0..self.shape.n_sets {
            let b = self.lay.set(s);
            let (r1, c1, r2, c2) = match self.shape.set_kind(s) {
                Kind::Attn => (3 * D, D, D, D),
                Kind::Ffn => (FF, D, D, FF),
            };
            wt.extend([Vec::new(), Vec::new(), transpose(&self.w[b + 2], r1, c1), transpose(&self.w[b + 3], r2, c2)]);
        }
        self.wt = wt;
    }

    pub fn count(&self) -> usize {
        self.w.iter().map(|x| x.len()).sum()
    }

    /// The numbers in the writes' weight sets (layer norms, tables and projections).
    pub fn write_weights(&self) -> usize {
        (0..self.shape.n_sets).map(|s| (0..4).map(|q| self.w[self.lay.set(s) + q].len()).sum::<usize>()).sum()
    }

    /// The stream before write `k`, `T x D`, as the last forward pass left it (`k = 0 ..= n_writes`; the last is the
    /// stream the read-out sees). In a turning arm the groups of `k = 5 .. 9` stand one place on and those of
    /// `k = 10 .. 14` two places on.
    pub fn stream(&self, k: usize) -> &[f32] {
        &self.xs[k]
    }

    /// The stream after write `k` and before its close, `T x D`, as the last forward pass left it.
    pub fn mid(&self, k: usize) -> &[f32] {
        &self.mid[k]
    }

    /// The probabilities of the last forward pass, `T x V`: row `p` is the next byte's after `win[..= p]`. Refused on
    /// the read path, whose predictions are not one a position: there [`Net::pred_probs`] gives the prediction of
    /// each symbol and [`Net::pred_targets`] lists them.
    pub fn probs(&self) -> &[f32] {
        assert!(!self.read_path, "probs() holds nothing on the read path: use pred_probs(j) for j in pred_targets()");
        &self.prob
    }

    /// Write `k` over `t` positions and its close: `xs[k]` to `mid[k]` to `xs[k + 1]`.
    fn write_fwd(&mut self, k: usize, t: usize) {
        let scale = 1.0 / (HD as f32).sqrt();
        let base = self.lay.set(self.shape.set[k]);
        let (lnw, lnb, m1, m2) = (&self.w[base], &self.w[base + 1], &self.wt[base + 2], &self.wt[base + 3]);
        let x = &self.xs[k];
        let ac = &mut self.acts[k];
        for p in 0..t {
            ac.r[p] =
                layer_norm(&x[p * D..(p + 1) * D], lnw, lnb, &mut ac.n[p * D..(p + 1) * D], &mut ac.h[p * D..(p + 1) * D]);
        }
        let y = &mut self.mid[k];
        match self.shape.kinds[k] {
            Kind::Attn => {
                mm_nt(&ac.h, m1, &mut ac.a, t, D, 3 * D);
                let (q, kt, v, sc) = (&mut self.hq, &mut self.hkt, &mut self.hv, &mut self.hs);
                for hh in 0..NH {
                    split_head(&ac.a, hh, t, q, kt, v);
                    // the scores q k^T for every pair, then the causal softmax row by row
                    sc.iter_mut().for_each(|x| *x = 0.0);
                    gemm(sc, q, HD, 1, kt, t, HD, t);
                    let att = &mut ac.b[hh * t * t..(hh + 1) * t * t];
                    for p in 0..t {
                        let row = &sc[p * t..(p + 1) * t];
                        let mut mx = f32::NEG_INFINITY;
                        for s in 0..=p {
                            mx = mx.max(row[s] * scale);
                        }
                        let mut sum = 0f32;
                        for s in 0..=p {
                            let e = (row[s] * scale - mx).exp();
                            att[p * t + s] = e;
                            sum += e;
                        }
                        for s in 0..=p {
                            att[p * t + s] /= sum;
                        }
                        for s in p + 1..t {
                            att[p * t + s] = 0.0;
                        }
                    }
                    // the heads' output A v
                    let oh = &mut self.ho;
                    oh.iter_mut().for_each(|x| *x = 0.0);
                    gemm(oh, att, t, 1, v, t, t, HD);
                    for p in 0..t {
                        ac.o[p * D + hh * HD..p * D + (hh + 1) * HD].copy_from_slice(&oh[p * HD..(p + 1) * HD]);
                    }
                }
                mm_nt(&ac.o, m2, y, t, D, D);
            }
            Kind::Ffn => {
                mm_nt(&ac.h, m1, &mut ac.a, t, D, FF);
                for (g, a) in ac.b.iter_mut().zip(ac.a.iter()) {
                    *g = gelu(*a);
                }
                mm_nt(&ac.b, m2, y, t, FF, D);
            }
        }
        for (m, xv) in y.iter_mut().zip(x.iter()) {
            *m += *xv;
        }
        // the close
        let (lo, hi) = self.xs.split_at_mut(k + 1);
        let _ = lo;
        let nx = &mut hi[0];
        let mid = &self.mid[k];
        if self.shape.turn_after[k] {
            let sc = &self.w[self.lay.scales.unwrap()];
            for p in 0..t {
                for g in 0..3 {
                    let g2 = (g + 1) % 3;
                    for i in 0..G {
                        nx[p * D + g2 * G + i] = sc[g2] * mid[p * D + g * G + i];
                    }
                }
            }
        } else if self.shape.scale_after[k] {
            let sc = &self.w[self.lay.scales.unwrap()];
            for p in 0..t {
                for g in 0..3 {
                    for i in 0..G {
                        nx[p * D + g * G + i] = sc[g] * mid[p * D + g * G + i];
                    }
                }
            }
        } else if let Some(l) = self.shape.rot_after[k] {
            let th = self.w[self.lay.theta.unwrap()][l];
            for st in 0..3 {
                let ang = stripe_angle(th, st);
                let (s, c) = ang.sin_cos();
                for p in 0..t {
                    for j in 0..G / 2 {
                        let i0 = p * D + st * G + 2 * j;
                        let (a, b) = (mid[i0], mid[i0 + 1]);
                        nx[i0] = c * a - s * b;
                        nx[i0 + 1] = s * a + c * b;
                    }
                }
            }
        } else {
            nx.copy_from_slice(mid);
        }
    }

    /// The reverse pass of write `k` and its close over `t` positions: `dx` is d/d `xs[k + 1]` on entry and
    /// d/d `xs[k]` on return; the write's weight gradients are added into `g`.
    #[allow(clippy::too_many_arguments)]
    fn write_back(
        &mut self,
        k: usize,
        t: usize,
        dx: &mut [f32],
        dmid: &mut [f32],
        dh: &mut [f32],
        dy2: &mut [f32],
        dy3: &mut [f32],
        g: &mut [Vec<f32>],
    ) {
        let scale = 1.0 / (HD as f32).sqrt();
        // the close's transpose: dx is d/d xs[k + 1]; dmid is d/d mid[k]
        if self.shape.turn_after[k] {
            let si = self.lay.scales.unwrap();
            let sc = self.w[si].clone();
            let mid = &self.mid[k];
            for p in 0..t {
                for gg in 0..3 {
                    let g2 = (gg + 1) % 3;
                    let mut acc = 0f32;
                    for i in 0..G {
                        let d = dx[p * D + g2 * G + i];
                        dmid[p * D + gg * G + i] = sc[g2] * d;
                        acc += d * mid[p * D + gg * G + i];
                    }
                    g[si][g2] += acc;
                }
            }
        } else if self.shape.scale_after[k] {
            let si = self.lay.scales.unwrap();
            let sc = self.w[si].clone();
            let mid = &self.mid[k];
            for p in 0..t {
                for gg in 0..3 {
                    let mut acc = 0f32;
                    for i in 0..G {
                        let d = dx[p * D + gg * G + i];
                        dmid[p * D + gg * G + i] = sc[gg] * d;
                        acc += d * mid[p * D + gg * G + i];
                    }
                    g[si][gg] += acc;
                }
            }
        } else if let Some(l) = self.shape.rot_after[k] {
            let ti = self.lay.theta.unwrap();
            let th = self.w[ti][l];
            let post = &self.xs[k + 1];
            let mut acc = 0f32;
            for st in 0..3 {
                let (s, c) = stripe_angle(th, st).sin_cos();
                for p in 0..t {
                    for j in 0..G / 2 {
                        let i0 = p * D + st * G + 2 * j;
                        let (d0, d1) = (dx[i0], dx[i0 + 1]);
                        dmid[i0] = c * d0 + s * d1;
                        dmid[i0 + 1] = -s * d0 + c * d1;
                        acc += d1 * post[i0] - d0 * post[i0 + 1];
                    }
                }
            }
            g[ti][l] += acc;
        } else {
            dmid.copy_from_slice(dx);
        }
        // the residual carries dmid to x_k; the write adds its own part
        dx.copy_from_slice(dmid);
        let base = self.lay.set(self.shape.set[k]);
        let ac = &self.acts[k];
        let gs = &mut g[base..base + 4];
        let (g01, g23) = gs.split_at_mut(2);
        let (glnw, glnb) = g01.split_at_mut(1);
        let (gm1, gm2) = g23.split_at_mut(1);
        let (lnw, m1, m2) = (&self.w[base], &self.w[base + 2], &self.w[base + 3]);
        let dhh = &mut *dh;
        dhh.iter_mut().for_each(|v| *v = 0.0);
        match self.shape.kinds[k] {
            Kind::Ffn => {
                let dge = &mut dy2[..t * FF];
                dge.iter_mut().for_each(|v| *v = 0.0);
                mm_back(dmid, &ac.b, m2, Some(dge), &mut gm2[0], t, FF, D);
                for (d, a) in dge.iter_mut().zip(ac.a.iter()) {
                    *d *= gelu_d(*a);
                }
                mm_back(dge, &ac.h, m1, Some(&mut *dhh), &mut gm1[0], t, D, FF);
            }
            Kind::Attn => {
                let dob = &mut dy2[..t * D];
                dob.iter_mut().for_each(|v| *v = 0.0);
                mm_back(dmid, &ac.o, m2, Some(dob), &mut gm2[0], t, D, D);
                let dq = &mut dy3[..t * 3 * D];
                dq.iter_mut().for_each(|v| *v = 0.0);
                let (q, kt, v, da) = (&mut self.hq, &mut self.hkt, &mut self.hv, &mut self.hs);
                let (doh, vt, k, g3) = (&mut self.ho, &mut self.hvt, &mut self.hk, &mut self.h3);
                for hh in 0..NH {
                    split_head(&ac.a, hh, t, q, kt, v);
                    for p in 0..t {
                        doh[p * HD..(p + 1) * HD].copy_from_slice(&dob[p * D + hh * HD..p * D + (hh + 1) * HD]);
                        for i in 0..HD {
                            vt[i * t + p] = v[p * HD + i];
                            k[p * HD + i] = kt[i * t + p];
                        }
                    }
                    let att = &ac.b[hh * t * t..(hh + 1) * t * t];
                    // dA = dO v^T; dv = A^T dO
                    da.iter_mut().for_each(|x| *x = 0.0);
                    gemm(da, doh, HD, 1, vt, t, HD, t);
                    g3.iter_mut().for_each(|x| *x = 0.0);
                    gemm(&mut g3[2 * t * HD..], att, 1, t, doh, t, t, HD);
                    // the softmax's reverse pass, scaled: dS = A (dA - sum_s A dA) / sqrt(HD); zero above the diagonal
                    for p in 0..t {
                        let mut bar = 0f32;
                        for s in 0..=p {
                            bar += att[p * t + s] * da[p * t + s];
                        }
                        for s in 0..t {
                            da[p * t + s] = if s <= p { att[p * t + s] * (da[p * t + s] - bar) * scale } else { 0.0 };
                        }
                    }
                    // dq = dS k; dk = dS^T q
                    let (gq, rest) = g3.split_at_mut(t * HD);
                    gemm(gq, da, t, 1, k, t, t, HD);
                    gemm(&mut rest[..t * HD], da, 1, t, q, t, t, HD);
                    for p in 0..t {
                        for (part, off) in [(0usize, 0usize), (1, D), (2, 2 * D)] {
                            dq[p * 3 * D + off + hh * HD..p * 3 * D + off + (hh + 1) * HD]
                                .copy_from_slice(&g3[part * t * HD + p * HD..part * t * HD + (p + 1) * HD]);
                        }
                    }
                }
                mm_back(dq, &ac.h, m1, Some(&mut *dhh), &mut gm1[0], t, D, 3 * D);
            }
        }
        for p in 0..t {
            layer_norm_back(
                &dhh[p * D..(p + 1) * D],
                &ac.n[p * D..(p + 1) * D],
                ac.r[p],
                lnw,
                &mut glnw[0],
                &mut glnb[0],
                &mut dx[p * D..(p + 1) * D],
            );
        }
    }

    /// The forward pass over `win[..T]`; returns the mean nats of predicting `win[1..=T]`.
    pub fn forward(&mut self, win: &[u8]) -> f64 {
        if self.read_path {
            return self.forward_reads(win);
        }
        assert!(self.bias.is_empty(), "a table under the logits is on the read path alone");
        let t = T;
        self.t = t;
        self.tokens.copy_from_slice(&win[..t]);
        let common = self.shape.common_pos;
        {
            let (wte, wpe) = (&self.w[0], &self.w[1]);
            let x = &mut self.xs[0];
            for p in 0..t {
                let tok = win[p] as usize;
                for i in 0..D {
                    let pe = if common { wpe[p * G + i % G] } else { wpe[p * D + i] };
                    x[p * D + i] = wte[tok * D + i] + pe;
                }
            }
        }
        for k in 0..self.shape.n_writes() {
            self.write_fwd(k, t);
        }
        let nw = self.shape.n_writes();
        let (lw, lb) = (&self.w[self.lay.lnf], &self.w[self.lay.lnf + 1]);
        let x = &self.xs[nw];
        for p in 0..t {
            self.rf[p] =
                layer_norm(&x[p * D..(p + 1) * D], lw, lb, &mut self.nf[p * D..(p + 1) * D], &mut self.hf[p * D..(p + 1) * D]);
        }
        mm_nt(&self.hf, &self.wt[0], &mut self.prob, t, D, V);
        let mut nats = 0.0f64;
        for p in 0..t {
            let l = &mut self.prob[p * V..(p + 1) * V];
            let mx = l.iter().cloned().fold(f32::NEG_INFINITY, f32::max);
            let s: f32 = l.iter().map(|v| (*v - mx).exp()).sum();
            let y = win[p + 1] as usize;
            nats -= (l[y] - mx - s.ln()) as f64;
            for v in l.iter_mut() {
                *v = (*v - mx).exp() / s;
            }
        }
        nats / t as f64
    }

    /// The reverse pass of the last forward pass for the mean nats; adds every tensor's gradient into `g`.
    pub fn backward(&mut self, win: &[u8], g: &mut [Vec<f32>]) {
        if self.read_path {
            return self.backward_reads(g);
        }
        let t = self.t;
        let nw = self.shape.n_writes();
        // the read-out
        let mut dl = vec![0f32; t * V];
        for p in 0..t {
            for v in 0..V {
                dl[p * V + v] = self.prob[p * V + v] / t as f32;
            }
            dl[p * V + win[p + 1] as usize] -= 1.0 / t as f32;
        }
        let mut dh = vec![0f32; t * D];
        mm_back(&dl, &self.hf, &self.w[0], Some(&mut dh), &mut g[0], t, D, V);
        let mut dx = vec![0f32; t * D];
        {
            let lnf = self.lay.lnf;
            let (ga, gb) = g.split_at_mut(lnf + 1);
            let (gw, gbias) = (&mut ga[lnf], &mut gb[0]);
            for p in 0..t {
                layer_norm_back(
                    &dh[p * D..(p + 1) * D],
                    &self.nf[p * D..(p + 1) * D],
                    self.rf[p],
                    &self.w[lnf],
                    gw,
                    gbias,
                    &mut dx[p * D..(p + 1) * D],
                );
            }
        }
        let mut dmid = vec![0f32; t * D];
        let mut dy2 = vec![0f32; t * FF.max(3 * D)];
        let mut dy3 = vec![0f32; t * FF.max(3 * D)];
        for k in (0..nw).rev() {
            self.write_back(k, t, &mut dx, &mut dmid, &mut dh, &mut dy2, &mut dy3, g);
        }
        // the embedding
        let common = self.shape.common_pos;
        let (g0, g1) = g.split_at_mut(1);
        for p in 0..t {
            let tok = self.tokens[p] as usize;
            for i in 0..D {
                let d = dx[p * D + i];
                g0[0][tok * D + i] += d;
                if common {
                    g1[0][p * G + i % G] += d;
                } else {
                    g1[0][p * D + i] += d;
                }
            }
        }
    }

    // ------------------------------------------------------------ the read path: a read table, (f)

    /// The turns of each symbol of a position's start: entry `j` (`1 ..= R - 1`) is for the symbol `R - j` places
    /// back, which was its position's `s_j` and was added after read `j - 1`: it is turned once for every close that
    /// turns after that read. Entry 0, the position's own `s_0`, is in place.
    fn start_turns(&self) -> Vec<usize> {
        let rd = &self.shape.reads;
        (0..rd.len()).map(|j| if j == 0 { 0 } else { self.shape.turns_after(Some(rd[j - 1])) }).collect()
    }

    /// The forward pass on the read path over a window `win` of `n` symbols; returns the mean nats of its `n - 1`
    /// predictions.
    ///
    /// With `R` reads (the table `shape.reads`), position `p` holds the symbols `u[R p] .. u[R p + R - 1]`. Its stream
    /// starts as `wte[u[R p]]`, plus for each `b` in `1 .. R` the row `wte[u[R p - b]]` turned by the turns of
    /// [`Net::start_turns`] (that symbol was its own position's `s_(R - b)`), plus the position clock where (a) puts
    /// it; the window's first position starts on `wte[u[0]]` and the clock alone. The writes run as in the arm. After
    /// read `r`'s write and its close, the read-out (the final norm and the tied symbol table) predicts `u[R p + r +
    /// 1]`, and for `r < R - 1` the row `wte[u[R p + r + 1]]` is then added to the stream as it stands. Positions
    /// whose predictions all lie past the window are not built; the count of positions is raised to a multiple of
    /// 16 with rows that hold the clock alone, which no kept prediction reads (attention reads positions up to its
    /// own). For `[4, 9, 14]` and 385 symbols: 128 positions, 384 predictions; for 129 symbols: 43 positions (48
    /// built), 128 predictions, the last read of position 42 dropped. A window of any other length from 2 to `R T +
    /// 1` symbols runs by the same rule, on `ceil((n - 1) / R)` positions, the last position adding only the rows
    /// its window holds.
    pub fn forward_reads(&mut self, win: &[u8]) -> f64 {
        let n = win.len();
        let rr = self.shape.reads.len();
        assert!(n >= 2, "a window of {n} symbols predicts nothing");
        let kept = n - 1;
        let real = kept.div_ceil(rr);
        assert!(real <= T, "{real} positions: the most is {T}");
        let t = real.div_ceil(16) * 16;
        self.t = t;
        self.n_pos = t;
        self.n_real = real;
        self.syms.clear();
        self.syms.extend_from_slice(win);
        let turns = self.start_turns();
        let biased = !self.bias.is_empty();
        if biased {
            assert_eq!(self.bias.len(), kept * V, "the table's rows: one a prediction");
            self.pred_nats.clear();
            self.pred_nats.resize(kept, 0.0);
        }
        {
            let common = self.shape.common_pos;
            let (wte, wpe) = (&self.w[0], &self.w[1]);
            let x = &mut self.xs[0];
            for p in 0..t {
                for i in 0..D {
                    let pe = if common { wpe[p * G + i % G] } else { wpe[p * D + i] };
                    if p >= real {
                        x[p * D + i] = pe;
                        continue;
                    }
                    let mut v = wte[win[rr * p] as usize * D + i];
                    for b in 1..rr {
                        if rr * p < b {
                            break;
                        }
                        // the turn moves group g to g + c: the number at place i came from group (i / G) - c
                        let gs = (i / G + 3 - turns[rr - b]) % 3;
                        v += wte[win[rr * p - b] as usize * D + gs * G + i % G];
                    }
                    x[p * D + i] = v + pe;
                }
            }
        }
        let nw = self.shape.n_writes();
        let mut r = 0;
        let mut nats = 0.0f64;
        for k in 0..nw {
            self.write_fwd(k, t);
            if k != self.shape.reads[r] {
                continue;
            }
            {
                let (lw, lb) = (&self.w[self.lay.lnf], &self.w[self.lay.lnf + 1]);
                let x = &self.xs[k + 1];
                let (nf, rf, hf) = (&mut self.rnf[r], &mut self.rrf[r], &mut self.rhf[r]);
                for p in 0..t {
                    rf[p] = layer_norm(&x[p * D..(p + 1) * D], lw, lb, &mut nf[p * D..(p + 1) * D], &mut hf[p * D..(p + 1) * D]);
                }
                mm_nt(hf, &self.wt[0], &mut self.rprob[r], t, D, V);
            }
            for p in 0..real {
                let j = rr * p + r + 1;
                if j >= n {
                    continue;
                }
                let l = &mut self.rprob[r][p * V..(p + 1) * V];
                let y = win[j] as usize;
                if biased {
                    let b = &self.bias[(j - 1) * V..j * V];
                    let mut z = [0f64; V];
                    for v in 0..V {
                        z[v] = l[v] as f64 + b[v];
                    }
                    let mx = z.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
                    let s: f64 = z.iter().map(|v| (*v - mx).exp()).sum();
                    let e = -(z[y] - mx - s.ln());
                    self.pred_nats[j - 1] = e;
                    nats += e;
                    for v in 0..V {
                        l[v] = ((z[v] - mx).exp() / s) as f32;
                    }
                    continue;
                }
                let mx = l.iter().cloned().fold(f32::NEG_INFINITY, f32::max);
                let s: f32 = l.iter().map(|v| (*v - mx).exp()).sum();
                nats -= (l[y] - mx - s.ln()) as f64;
                for v in l.iter_mut() {
                    *v = (*v - mx).exp() / s;
                }
            }
            if r + 1 < rr {
                let wte = &self.w[0];
                let x = &mut self.xs[k + 1];
                for p in 0..real {
                    let j = rr * p + r + 1;
                    if j >= n {
                        continue;
                    }
                    let row = &wte[win[j] as usize * D..(win[j] as usize + 1) * D];
                    for i in 0..D {
                        x[p * D + i] += row[i];
                    }
                }
            }
            r += 1;
        }
        nats / kept as f64
    }

    /// The reverse pass of the last [`Net::forward_reads`] for its mean nats; adds every tensor's gradient into `g`.
    /// Walking the writes down, at read `r`'s write: the row added after the read takes the stream's gradient into
    /// `wte` (it has no gradient of its own), then the read-out's reverse pass adds its part to the stream's gradient
    /// and to `wte`'s (the read-out is used `R` times a position), then the write's own reverse pass. The start's
    /// turned rows carry the stream's gradient to `wte` through the inverse turn.
    fn backward_reads(&mut self, g: &mut [Vec<f32>]) {
        let t = self.t;
        let real = self.n_real;
        let rr = self.shape.reads.len();
        let nw = self.shape.n_writes();
        let syms = std::mem::take(&mut self.syms);
        let n = syms.len();
        let kept = n - 1;
        let lnf = self.lay.lnf;
        let mut dx = vec![0f32; t * D];
        let mut dh = vec![0f32; t * D];
        let mut dl = vec![0f32; t * V];
        let mut dmid = vec![0f32; t * D];
        let mut dy2 = vec![0f32; t * FF.max(3 * D)];
        let mut dy3 = vec![0f32; t * FF.max(3 * D)];
        let mut r = rr;
        for k in (0..nw).rev() {
            if r > 0 && self.shape.reads[r - 1] == k {
                r -= 1;
                if r + 1 < rr {
                    for p in 0..real {
                        let j = rr * p + r + 1;
                        if j >= n {
                            continue;
                        }
                        let o = syms[j] as usize * D;
                        for i in 0..D {
                            g[0][o + i] += dx[p * D + i];
                        }
                    }
                }
                dl.iter_mut().for_each(|v| *v = 0.0);
                for p in 0..real {
                    let j = rr * p + r + 1;
                    if j >= n {
                        continue;
                    }
                    for v in 0..V {
                        dl[p * V + v] = self.rprob[r][p * V + v] / kept as f32;
                    }
                    dl[p * V + syms[j] as usize] -= 1.0 / kept as f32;
                }
                dh.iter_mut().for_each(|v| *v = 0.0);
                mm_back(&dl, &self.rhf[r], &self.w[0], Some(&mut dh), &mut g[0], t, D, V);
                let (ga, gb) = g.split_at_mut(lnf + 1);
                let (gw, gbias) = (&mut ga[lnf], &mut gb[0]);
                for p in 0..t {
                    layer_norm_back(
                        &dh[p * D..(p + 1) * D],
                        &self.rnf[r][p * D..(p + 1) * D],
                        self.rrf[r][p],
                        &self.w[lnf],
                        gw,
                        gbias,
                        &mut dx[p * D..(p + 1) * D],
                    );
                }
            }
            self.write_back(k, t, &mut dx, &mut dmid, &mut dh, &mut dy2, &mut dy3, g);
        }
        // the start; the rows past the window's positions hold the clock alone and carry no gradient
        let turns = self.start_turns();
        let common = self.shape.common_pos;
        let (g0, g1) = g.split_at_mut(1);
        for p in 0..real {
            let tok = syms[rr * p] as usize;
            for i in 0..D {
                let d = dx[p * D + i];
                g0[0][tok * D + i] += d;
                if common {
                    g1[0][p * G + i % G] += d;
                } else {
                    g1[0][p * D + i] += d;
                }
            }
            for b in 1..rr {
                if rr * p < b {
                    break;
                }
                let o = syms[rr * p - b] as usize * D;
                for i in 0..D {
                    let gs = (i / G + 3 - turns[rr - b]) % 3;
                    g0[0][o + gs * G + i % G] += dx[p * D + i];
                }
            }
        }
        self.syms = syms;
    }

    /// The probabilities of the last forward pass on the read path for the prediction of symbol `j`
    /// (`1 ..= n - 1`): read `(j - 1) mod R` of position `(j - 1) / R`.
    pub fn pred_probs(&self, j: usize) -> &[f32] {
        assert!(self.read_path && j >= 1 && j < self.syms.len(), "no prediction of symbol {j}");
        let rr = self.shape.reads.len();
        let (p, r) = ((j - 1) / rr, (j - 1) % rr);
        &self.rprob[r][p * V..(p + 1) * V]
    }

    /// The symbols the kept predictions of the last forward pass on the read path predict, in position order:
    /// `1 ..= n - 1`, each once.
    pub fn pred_targets(&self) -> Vec<usize> {
        assert!(self.read_path);
        let rr = self.shape.reads.len();
        let mut v = Vec::new();
        for p in 0..self.n_real {
            for r in 0..rr {
                let j = rr * p + r + 1;
                if j < self.syms.len() {
                    v.push(j);
                }
            }
        }
        v
    }

    /// The positions the last forward pass on the read path built (a multiple of 16) and those that hold a symbol.
    pub fn positions(&self) -> (usize, usize) {
        (self.n_pos, self.n_real)
    }
}

impl Model for Net {
    fn params(&mut self) -> &mut [Vec<f32>] {
        &mut self.w
    }
    fn names(&self) -> Vec<String> {
        self.names.clone()
    }
    fn decay(&self) -> Vec<bool> {
        self.decay.clone()
    }
    fn loss_grad(&mut self, win: &[u8], grads: &mut [Vec<f32>]) -> f64 {
        let nats = self.forward(win);
        self.backward(win, grads);
        nats
    }
    fn nats(&mut self, win: &[u8]) -> f64 {
        self.forward(win)
    }
    fn sync(&mut self) {
        Net::sync(self);
    }
}

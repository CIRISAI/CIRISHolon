//! Lane GW (`engine/kernel/SPEC_GOLDWORM.md`): the referee of RATCHET's traced GoldWorm on the kernel.
//!
//! The forward pass is RATCHET's `trace_engine` at `d60123e7`, vendored byte-identical (`engine/vendor/trace_engine/`, GW0),
//! and its leaves are imported, never transcribed: `sum_dot`, `splitmix`, `ln`, `exp_`, `tanh_`, `gelu`, `Engine::trace`
//! (section 7). This file adds:
//!
//! - [`Gw`], every export of section 6 with the kernel's refusals, around `Engine::step` called unchanged;
//! - [`StepStates`], the one composition the referee writes: the imported leaves in `Engine::step`'s order (lib.rs lines 122
//!   to 172), over the core laid out by the public `layout`, with its own key and value cache, exposing the thirteen states.
//!   GW2 holds its logits to `Engine::step`'s in bits;
//! - [`read_axis`] (f32) and [`read_axis_f64`], the referee of `$read_axis_f32` (section 3, item 3), and [`ln_via_read`], the
//!   norm built on it (GW-RD holds it to lib.rs's `ln`);
//! - the synthetic cores, sequences and drawn inputs of section 9;
//! - [`Var`], the forms the plants of section 12 change, for the counts printed and committed with step 1.
//!
//! Plants compiled in by the environment variable `GW_PLANT` (section 12): `GWP13` (the composition reordered: block 0's MLP
//! write added before its attention write) and `GWP12r` (the read normalised). None by default.

use holon_unify::splitmix::at;
use trace_engine::{self as te, layout, Engine, CTX, D, FF, HD, NH, NL, VOC};

pub const PLANT: Option<&str> = option_env!("GW_PLANT");
fn planted(p: &str) -> bool {
    PLANT == Some(p)
}

/// lib.rs's `EPS` (private there): `1e-5_f32`, bits `0x3727C5AC` (section 3's constants table). GW-RD holds the norm built on
/// it to lib.rs's `ln`, so a wrong value here turns GW-RD red.
pub const EPS: f32 = 1e-5;
/// The number of tensors in `layout(q, atoms)`.
pub const NT: usize = 4 + 12 * NL;
/// The number of states a step writes: the embedding, then two writes per block.
pub const NSTATE: usize = 1 + 2 * NL;

// ------------------------------------------------------------------------------------------------ the read (section 3, item 3)

/// The read about an axis `a` given unnormalised, `R_(a/|a|)(e) f`, in section 3's form, f32: `s = DOT(a, f)`, `aa = DOT(a, a)`,
/// `d = s / aa`; `along_i = a_i * d`, `across_i = f_i - along_i`, `out_i = along_i + e * across_i`. Returns `(out, across)`.
/// Every DOT is from `+0.0` in index order. Plant `GWP12r` normalises the axis first (section 12).
pub fn read_axis(f: &[f32], a: &[f32], e: f32) -> (Vec<f32>, Vec<f32>) {
    read_axis_form(f, a, e, planted("GWP12r"), false)
}

/// The read's form with the two changes the plants make: `normalised` (GWP12, GWP12r: `n = a / sqrt(a . a)`,
/// `d = f . n`, `along_i = n_i * d`) and `reversed` (GWP3: every DOT from index `n - 1` down to `0`).
pub fn read_axis_form(f: &[f32], a: &[f32], e: f32, normalised: bool, reversed: bool) -> (Vec<f32>, Vec<f32>) {
    let n = f.len();
    assert_eq!(a.len(), n);
    let dot = |x: &[f32], y: &[f32]| if reversed { dot_rev(x, y) } else { dot_f32(x, y) };
    let along: Vec<f32> = if normalised {
        let r = dot(a, a).sqrt();
        let nn: Vec<f32> = a.iter().map(|ai| ai / r).collect();
        let d = dot(f, &nn);
        nn.iter().map(|ni| ni * d).collect()
    } else {
        let s = dot(a, f);
        let aa = dot(a, a);
        let d = s / aa;
        a.iter().map(|ai| ai * d).collect()
    };
    let across: Vec<f32> = (0..n).map(|i| f[i] - along[i]).collect();
    let out: Vec<f32> = (0..n).map(|i| along[i] + e * across[i]).collect();
    (out, across)
}

/// The same text in f64, at any width (GW-RD's comparison with `held_reads::read_vec` at width 3). Plant `GWP12r` applies to
/// this copy too.
pub fn read_axis_f64(f: &[f64], a: &[f64], e: f64) -> (Vec<f64>, Vec<f64>) {
    let n = f.len();
    let dot = |x: &[f64], y: &[f64]| {
        let mut s = 0f64;
        for i in 0..x.len() {
            s += x[i] * y[i];
        }
        s
    };
    let along: Vec<f64> = if planted("GWP12r") {
        let r = dot(a, a).sqrt();
        let nn: Vec<f64> = a.iter().map(|ai| ai / r).collect();
        let d = dot(f, &nn);
        nn.iter().map(|ni| ni * d).collect()
    } else {
        let d = dot(a, f) / dot(a, a);
        a.iter().map(|ai| ai * d).collect()
    };
    let across: Vec<f64> = (0..n).map(|i| f[i] - along[i]).collect();
    let out: Vec<f64> = (0..n).map(|i| along[i] + e * across[i]).collect();
    (out, across)
}

/// The uniform axis, unnormalised: 192 entries of `1.0` (`ONES`, section 5).
pub fn ones() -> Vec<f32> {
    vec![1.0f32; D]
}

/// The layer norm built on the read (section 3's LN): `across` from `read_axis(x, ONES, 0)`, `var = DOT(across, across) /
/// 192`, `r = 1 / sqrt(var + EPS)`, `out_i = ((across_i * r) * w_i) + b_i`.
pub fn ln_via_read(x: &[f32], w: &[f32], b: &[f32]) -> Vec<f32> {
    ln_read_form(x, w, b, planted("GWP12r"), false)
}

fn ln_read_form(x: &[f32], w: &[f32], b: &[f32], normalised: bool, reversed: bool) -> Vec<f32> {
    let (_, across) = read_axis_form(x, &ones(), 0.0, normalised, reversed);
    let var = if reversed { dot_rev(&across, &across) } else { dot_f32(&across, &across) } / D as f32;
    let r = 1.0 / (var + EPS).sqrt();
    (0..D).map(|i| across[i] * r * w[i] + b[i]).collect()
}

/// The read's `along` part about `ONES` (the norm's mean, in every entry), in a stated form.
pub fn mean_form(x: &[f32], normalised: bool) -> f32 {
    let (out, _) = read_axis_form(x, &ones(), 0.0, normalised, false);
    out[0]
}

/// `DOT` from `+0.0` in index order: lib.rs's `sum_dot`, imported.
#[inline]
pub fn dot_f32(a: &[f32], b: &[f32]) -> f32 {
    te::sum_dot(a, b)
}

/// `DOT` from `+0.0`, from index `n - 1` down to `0` (plants GWP3, GWP10).
#[inline]
pub fn dot_rev(a: &[f32], b: &[f32]) -> f32 {
    let mut s = 0f32;
    for i in (0..a.len()).rev() {
        s += a[i] * b[i];
    }
    s
}

// ------------------------------------------------------------------------------------------------ the hash (section 8)

/// RATCHET's key for term `j` of unit `n`'s code on `side` of block `l`.
#[inline]
pub fn key(l: usize, side: u64, n: usize, j: u64) -> u64 {
    ((l as u64) << 40) | (side << 32) | ((n as u64) << 8) | j
}

/// CODE in a stated term order: lib.rs's `Engine::trace` body with `j` taken from `order` (GWP3b runs `3, 2, 1, 0`), and with a
/// stated mixer (GWP1's paper check passes a mixer with one constant bit changed). The first term is taken as it stands.
pub fn code_form(pool: &[f32], q: usize, atoms: usize, l: usize, side: u64, n: usize, order: [u64; 4], mix: fn(u64) -> u64) -> Vec<f32> {
    let mut out = vec![0f32; q];
    for (c, j) in order.into_iter().enumerate() {
        let h = mix(key(l, side, n, j));
        let row = &pool[(h % atoms as u64) as usize * q..][..q];
        let neg = h >> 63 != 0;
        for i in 0..q {
            let r = if neg { -row[i] } else { row[i] };
            out[i] = if c == 0 { r } else { out[i] + r };
        }
    }
    out
}

/// GWP1's mixer: lib.rs's `splitmix` with `0xBF58476D1CE4E5B9` written `0xBF58476D1CE4E5B8`.
pub fn splitmix_gwp1(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9E3779B97F4A7C15);
    x = (x ^ (x >> 30)).wrapping_mul(0xBF58476D1CE4E5B8);
    x = (x ^ (x >> 27)).wrapping_mul(0x94D049BB133111EB);
    x ^ (x >> 31)
}

// ------------------------------------------------------------------------------------------------ the cores (section 9)

/// `SEED_GW`, "GOLDWORM".
pub const SEED_GW: u64 = 0x474F_4C44_574F_524D;
/// The four synthetic cores: (name, q, atoms).
pub const CORES: [(&str, usize, usize); 4] = [("S32", 32, 192), ("S16", 16, 192), ("S64", 64, 192), ("S32P", 32, 61)];

/// The number of floats of `layout(q, atoms)`.
pub fn nfloats(q: usize, atoms: usize) -> usize {
    layout(q, atoms).iter().map(|(_, n)| n).sum()
}

/// A synthetic core (section 9): for tensor `k` and element `i`, `m = at(SEED_GW, (k << 32) | i) >> 40`, `v = f32(m) * 2^-23 -
/// 1.0` (exact, in `[-1, 1)`); the entry is `v * 2^-2` for `wte`, `wpe`, `az`, `ay`; `v * 2^-3` for `qkv`, `proj`, `ut`, `v`;
/// `v * 2^-5` for `s`, `s2` and every norm bias; `1.0 + v * 2^-3` (one f32 add) for every norm weight.
pub fn synthetic_core(q: usize, atoms: usize) -> Vec<f32> {
    let lay = layout(q, atoms);
    let mut out = Vec::with_capacity(nfloats(q, atoms));
    for (k, (name, len)) in lay.iter().enumerate() {
        let base = name.rsplit('.').next().unwrap();
        for i in 0..*len {
            let m = at(SEED_GW, ((k as u64) << 32) | i as u64) >> 40;
            let v = (m as f32) * f32::from_bits(0x3400_0000) - 1.0; // 2^-23
            let x = match base {
                "wte" | "wpe" | "az" | "ay" => v * 0.25,
                "qkv" | "proj" | "ut" | "v" => v * 0.125,
                "s" | "s2" | "lnf_b" | "ln1_b" | "ln2_b" => v * 0.03125,
                "lnf_w" | "ln1_w" | "ln2_w" => 1.0 + v * 0.125,
                other => panic!("tensor {other} has no stated scale"),
            };
            out.push(x);
        }
    }
    assert_eq!(out.len(), nfloats(q, atoms));
    out
}

/// The overflow core (section 9, `gw-refuse`): `S32` with every entry of `wpe` row 65 set to `0x7F61B1E6` (`3e38`).
pub fn overflow_core() -> Vec<f32> {
    let mut c = synthetic_core(32, 192);
    let wpe = VOC * D; // tensor 1 starts after wte
    for i in 0..D {
        c[wpe + 65 * D + i] = f32::from_bits(0x7F61_B1E6);
    }
    c
}

/// The core as little-endian bytes, the file every engine reads.
pub fn core_bytes(c: &[f32]) -> Vec<u8> {
    let mut b = Vec::with_capacity(c.len() * 4);
    for v in c {
        b.extend_from_slice(&v.to_le_bytes());
    }
    b
}

// ------------------------------------------------------------------------------------------------ the sequences (section 9)

/// One operation of a run: a step on a byte, or `gw_reset`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    Step(u8),
    Reset,
}

pub const T2_TEXT: &str = "A small worm dug a long tunnel under the garden. Each day it found a new stone, and each stone had a story. ";

pub fn t1() -> Vec<u8> {
    (0..=255u8).collect()
}
pub fn t2() -> Vec<u8> {
    T2_TEXT.bytes().cycle().take(256).collect()
}
pub fn t3() -> Vec<u8> {
    (0..256u64).map(|t| (at(0x4757_5F54_4558_5433, t) >> 56) as u8).collect()
}

/// The four sequences as runs: `T1` to `T3` are 256 steps; `T4` is `T2`'s first 100 bytes, `gw_reset`, then `T1`'s first 100.
pub fn sequences() -> Vec<(&'static str, Vec<Op>)> {
    let steps = |v: Vec<u8>| v.into_iter().map(Op::Step).collect::<Vec<_>>();
    let mut t4: Vec<Op> = t2()[..100].iter().map(|&b| Op::Step(b)).collect();
    t4.push(Op::Reset);
    t4.extend(t1()[..100].iter().map(|&b| Op::Step(b)));
    vec![("T1", steps(t1())), ("T2", steps(t2())), ("T3", steps(t3())), ("T4", t4)]
}

// ------------------------------------------------------------------------------------------------ the drawn inputs (section 9)

/// `GWPINS01`: the stream every drawn input of the pins comes from, restarted per pin.
pub const SEED_PINS: u64 = 0x4757_5049_4E53_3031;

/// Draw `i`'s 24-bit integer.
#[inline]
pub fn draw_m(i: u64) -> u64 {
    at(SEED_PINS, i) >> 40
}
/// A value in `[-1, 1)`: `(m - 2^23) * 2^-23`, exact.
#[inline]
pub fn draw_unit(i: u64) -> f32 {
    ((draw_m(i) as i64 - (1 << 23)) as f32) * f32::from_bits(0x3400_0000)
}
/// The same value in f64, exact.
#[inline]
pub fn draw_unit_f64(i: u64) -> f64 {
    (draw_m(i) as i64 - (1 << 23)) as f64 * (2f64).powi(-23)
}
/// A value in `[-128, 128)`: `(m - 2^23) * 2^-16`, exact.
#[inline]
pub fn draw_wide(i: u64) -> f32 {
    ((draw_m(i) as i64 - (1 << 23)) as f32) * f32::from_bits(0x3780_0000)
}
/// A keep in `[0, 1)`: `m * 2^-24`, exact.
#[inline]
pub fn draw_keep(i: u64) -> f32 {
    (draw_m(i) as f32) * f32::from_bits(0x3380_0000)
}
/// A subnormal: the bits `((u >> 63) << 31) | (m & 0x7FFFFF)`.
#[inline]
pub fn draw_subnormal(i: u64) -> f32 {
    let u = at(SEED_PINS, i);
    f32::from_bits((((u >> 63) as u32) << 31) | ((u >> 40) as u32 & 0x7F_FFFF))
}

// ------------------------------------------------------------------------------------------------ the composition

/// Which forms the forward pass uses: the plain composition (lib.rs's), or the form a plant of section 12 changes, for the
/// counts printed and committed with step 1.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Var {
    /// lib.rs's leaves, imported, in `Engine::step`'s order.
    Plain,
    /// GWP3: the kernel's `$osum_dot_f32` reversed; it carries every DOT, the norm's two sums (through the read) and
    /// attention's weighted sum. The softmax's `z` and the units' sum `c` are inline loops and keep their order.
    Gwp3,
    /// GWP3b: CODE's `j` loop run `3, 2, 1, 0`.
    Gwp3b,
    /// GWP10: lib.rs's `sum_dot` reversed; `ln`'s loops are its own and keep their order.
    Gwp10,
    /// GWP12: the read normalised in the norm.
    Gwp12,
}

/// The referee's composition: lib.rs's `Engine::step` (lines 122 to 172), its leaves imported, exposing the thirteen states.
pub struct StepStates {
    q: usize,
    atoms: usize,
    core: Vec<f32>,
    off: Vec<usize>,
    /// An engine on the same core, used for `Engine::trace` only (it is never stepped).
    tracer: Engine,
    pos: usize,
    k: Vec<Vec<f32>>,
    v: Vec<Vec<f32>>,
    pub var: Var,
    pub logits: Vec<f32>,
    /// The stream after each write of the last step: 0 the embedding; `2l + 1` after block `l`'s attention; `2l + 2` after its MLP.
    pub states: Vec<Vec<f32>>,
}

impl StepStates {
    pub fn new(core: Vec<f32>, q: usize, atoms: usize, var: Var) -> StepStates {
        let lay = layout(q, atoms);
        let mut off = Vec::with_capacity(lay.len());
        let mut o = 0;
        for (_, n) in &lay {
            off.push(o);
            o += n;
        }
        assert_eq!(o, core.len());
        let tracer = Engine::new(core.clone(), q, atoms);
        StepStates {
            q,
            atoms,
            core,
            off,
            tracer,
            pos: 0,
            k: vec![vec![]; NL],
            v: vec![vec![]; NL],
            var,
            logits: vec![0f32; VOC],
            states: vec![vec![0f32; D]; NSTATE],
        }
    }
    fn t(&self, i: usize, n: usize) -> &[f32] {
        &self.core[self.off[i]..self.off[i] + n]
    }
    pub fn pos(&self) -> usize {
        self.pos
    }
    pub fn reset(&mut self) {
        self.pos = 0;
        for l in 0..NL {
            self.k[l].clear();
            self.v[l].clear();
        }
        self.logits = vec![0f32; VOC];
        self.states = vec![vec![0f32; D]; NSTATE];
    }
    fn dot(&self, a: &[f32], b: &[f32]) -> f32 {
        match self.var {
            Var::Gwp3 | Var::Gwp10 => dot_rev(a, b),
            _ => te::sum_dot(a, b),
        }
    }
    fn ln(&self, x: &[f32], w: &[f32], b: &[f32]) -> Vec<f32> {
        match self.var {
            Var::Gwp3 => ln_read_form(x, w, b, false, true),
            Var::Gwp12 => ln_read_form(x, w, b, true, false),
            _ => te::ln(x, w, b),
        }
    }
    fn code(&self, pool: &[f32], l: usize, side: u64, n: usize, out: &mut [f32]) {
        if self.var == Var::Gwp3b {
            let q = self.q;
            for (c, j) in [3u64, 2, 1, 0].into_iter().enumerate() {
                let h = te::splitmix(key(l, side, n, j));
                let row = &pool[(h % self.atoms as u64) as usize * q..][..q];
                let neg = h >> 63 != 0;
                for i in 0..q {
                    let r = if neg { -row[i] } else { row[i] };
                    out[i] = if c == 0 { r } else { out[i] + r };
                }
            }
        } else {
            self.tracer.trace(pool, l, side, n, out);
        }
    }

    /// Block `l`'s attention write from the normed state `h` (lib.rs lines 129 to 149, then `proj`).
    fn attention(&mut self, l: usize, h: &[f32]) -> Vec<f32> {
        let bi = 4 + l * 12;
        let wq = self.t(bi + 2, 3 * D * D).to_vec();
        let qkv: Vec<f32> = (0..3 * D).map(|o| self.dot(&wq[o * D..(o + 1) * D], h)).collect();
        self.k[l].extend_from_slice(&qkv[D..2 * D]);
        self.v[l].extend_from_slice(&qkv[2 * D..]);
        let n = self.pos + 1;
        let mut o = vec![0f32; D];
        let sc = 1.0 / (HD as f32).sqrt();
        for hh in 0..NH {
            let qh = &qkv[hh * HD..(hh + 1) * HD];
            let mut s: Vec<f32> = (0..n).map(|t| self.dot(qh, &self.k[l][t * D + hh * HD..t * D + (hh + 1) * HD]) * sc).collect();
            let mut mx = f32::NEG_INFINITY;
            for e in &s {
                if *e > mx {
                    mx = *e;
                }
            }
            let mut z = 0f32;
            for e in s.iter_mut() {
                *e = te::exp_(*e - mx);
                z += *e;
            }
            for i in 0..HD {
                if self.var == Var::Gwp3 {
                    let mut acc = 0f32;
                    for t in (0..n).rev() {
                        acc += s[t] / z * self.v[l][t * D + hh * HD + i];
                    }
                    o[hh * HD + i] = acc;
                } else {
                    let mut acc = 0f32;
                    for t in 0..n {
                        acc += s[t] / z * self.v[l][t * D + hh * HD + i];
                    }
                    o[hh * HD + i] = acc;
                }
            }
        }
        let wp = self.t(bi + 3, D * D).to_vec();
        (0..D).map(|i| self.dot(&wp[i * D..(i + 1) * D], &o)).collect()
    }

    /// Block `l`'s MLP write from the stream `x` (lib.rs lines 151 to 168).
    fn mlp(&self, l: usize, x: &[f32]) -> Vec<f32> {
        let (q, bi) = (self.q, 4 + l * 12);
        let xh = self.ln(x, self.t(bi + 4, D), self.t(bi + 5, D));
        let (ut, sm, s2, vm) = (self.t(bi + 6, q * D), self.t(bi + 7, q * D), self.t(bi + 8, q * D), self.t(bi + 9, D * q));
        let (az, ay) = (self.t(bi + 10, self.atoms * q), self.t(bi + 11, self.atoms * q));
        let hq: Vec<f32> =
            (0..q).map(|j| self.dot(&ut[j * D..(j + 1) * D], &xh) * (1.0 + self.dot(&sm[j * D..(j + 1) * D], &xh))).collect();
        let mut c = vec![0f32; q];
        let (mut zc, mut yc) = (vec![0f32; q], vec![0f32; q]);
        for nn in 0..FF {
            self.code(az, l, 0, nn, &mut zc);
            let a = te::gelu(self.dot(&zc, &hq));
            self.code(ay, l, 1, nn, &mut yc);
            for j in 0..q {
                c[j] += a * yc[j];
            }
        }
        let e: Vec<f32> = (0..q).map(|j| c[j] * (1.0 + self.dot(&s2[j * D..(j + 1) * D], &xh))).collect();
        (0..D).map(|i| self.dot(&vm[i * q..(i + 1) * q], &e)).collect()
    }

    /// One byte: section 4, in lib.rs's order. The caller keeps `pos < CTX` (lib.rs panics past it; `Gw` refuses).
    pub fn step(&mut self, byte: u8) {
        assert!(self.pos < CTX);
        let mut x: Vec<f32> = {
            let wte = self.t(0, VOC * D);
            let wpe = self.t(1, CTX * D);
            (0..D).map(|i| wte[byte as usize * D + i] + wpe[self.pos * D + i]).collect()
        };
        self.states[0].copy_from_slice(&x);
        for l in 0..NL {
            let bi = 4 + l * 12;
            if l == 0 && planted("GWP13") {
                // GWP13: block 0's MLP write added before its attention write.
                let h = self.ln(&x, self.t(bi, D), self.t(bi + 1, D));
                let aw = self.attention(l, &h);
                let mw = self.mlp(l, &x);
                for i in 0..D {
                    x[i] += mw[i];
                }
                self.states[1].copy_from_slice(&x);
                for i in 0..D {
                    x[i] += aw[i];
                }
                self.states[2].copy_from_slice(&x);
                continue;
            }
            let h = self.ln(&x, self.t(bi, D), self.t(bi + 1, D));
            let aw = self.attention(l, &h);
            for i in 0..D {
                x[i] += aw[i];
            }
            self.states[2 * l + 1].copy_from_slice(&x);
            let mw = self.mlp(l, &x);
            for i in 0..D {
                x[i] += mw[i];
            }
            self.states[2 * l + 2].copy_from_slice(&x);
        }
        self.pos += 1;
        let hn = self.ln(&x, self.t(2, D), self.t(3, D));
        let lg: Vec<f32> = {
            let wte = self.t(0, VOC * D);
            (0..VOC).map(|c| self.dot(&wte[c * D..(c + 1) * D], &hn)).collect()
        };
        self.logits = lg;
    }

    /// The thirteen norm inputs of the last step, with each norm's weight and bias tensor indices: block `l`'s first norm reads
    /// state `2l`, its second state `2l + 1`, the final norm state 12.
    pub fn norm_inputs(&self) -> Vec<(Vec<f32>, usize, usize)> {
        let mut v = Vec::with_capacity(NSTATE);
        for l in 0..NL {
            let bi = 4 + l * 12;
            v.push((self.states[2 * l].clone(), bi, bi + 1));
            v.push((self.states[2 * l + 1].clone(), bi + 4, bi + 5));
        }
        v.push((self.states[NSTATE - 1].clone(), 2, 3));
        v
    }
    /// Tensor `i`, whole.
    pub fn tensor(&self, i: usize) -> &[f32] {
        let len = if i + 1 < self.off.len() { self.off[i + 1] - self.off[i] } else { self.core.len() - self.off[i] };
        &self.core[self.off[i]..self.off[i] + len]
    }
}

// ------------------------------------------------------------------------------------------------ the exports (section 6)

/// A refusal's reason, `why` (section 6).
pub mod why {
    pub const NO_CORE: i32 = 1;
    pub const BYTE: i32 = 2;
    pub const FULL: i32 = 3;
    pub const POISONED: i32 = 4;
    pub const NONFINITE_LOGIT: i32 = 5;
    pub const SHAPE: i32 = 6;
    pub const CORE_NONFINITE: i32 = 7;
    pub const INDEX: i32 = 8;
    pub const PROBE: i32 = 9;
}

#[inline]
fn finite(x: f32) -> bool {
    x.to_bits() & 0x7F80_0000 != 0x7F80_0000
}

/// Every export of section 6, with the kernel's refusals; `gw_step` calls `Engine::step` unchanged.
pub struct Gw {
    core_ok: bool,
    q: usize,
    atoms: usize,
    core: Vec<f32>,
    engine: Option<Engine>,
    states: Option<StepStates>,
    pos: usize,
    poisoned: bool,
    stepped: bool,
    refusals: i32,
    why: i32,
    pub logits: Vec<f32>,
}

impl Default for Gw {
    fn default() -> Self {
        Gw::new()
    }
}

impl Gw {
    pub fn new() -> Gw {
        Gw {
            core_ok: false,
            q: 0,
            atoms: 0,
            core: vec![],
            engine: None,
            states: None,
            pos: 0,
            poisoned: false,
            stepped: false,
            refusals: 0,
            why: 0,
            logits: vec![0f32; VOC],
        }
    }
    fn refuse(&mut self, w: i32) {
        self.refusals += 1;
        self.why = w;
    }
    pub fn pos(&self) -> i32 {
        self.pos as i32
    }
    pub fn refusals(&self) -> i32 {
        self.refusals
    }
    pub fn why(&self) -> i32 {
        self.why
    }

    /// `gw_core(q, atoms)` on the core the host wrote. Returns 1, or 0 refused (`why` 6, 7).
    pub fn core(&mut self, q: i32, atoms: i32, core: Vec<f32>) -> i32 {
        if !(1..=64).contains(&q) || !(1..=192).contains(&atoms) {
            self.core_ok = false;
            self.refuse(why::SHAPE);
            return 0;
        }
        let (q, atoms) = (q as usize, atoms as usize);
        assert_eq!(core.len(), nfloats(q, atoms), "the host writes the layout's length");
        if core.iter().any(|&v| !finite(v)) {
            self.core_ok = false;
            self.refuse(why::CORE_NONFINITE);
            return 0;
        }
        self.engine = Some(Engine::new(core.clone(), q, atoms));
        self.states = Some(StepStates::new(core.clone(), q, atoms, Var::Plain));
        self.core = core;
        self.q = q;
        self.atoms = atoms;
        self.core_ok = true;
        self.reset();
        1
    }

    /// `gw_reset()`.
    pub fn reset(&mut self) {
        self.pos = 0;
        self.poisoned = false;
        self.stepped = false;
        if let Some(e) = self.engine.as_mut() {
            e.reset();
        }
        if let Some(s) = self.states.as_mut() {
            s.reset();
        }
        self.logits = vec![0f32; VOC];
    }

    /// `gw_step(byte)`: `Ok` with the logits, or `Err(why)` refused.
    pub fn step(&mut self, byte: i32) -> Result<&[f32], i32> {
        let w = if !self.core_ok {
            why::NO_CORE
        } else if !(0..=255).contains(&byte) {
            why::BYTE
        } else if self.pos == CTX {
            why::FULL
        } else if self.poisoned {
            why::POISONED
        } else {
            0
        };
        if w != 0 {
            self.refuse(w);
            return Err(w);
        }
        let e = self.engine.as_mut().unwrap();
        e.step(byte as u8);
        let lg = e.logits.clone();
        self.states.as_mut().unwrap().step(byte as u8);
        self.pos += 1;
        if lg.iter().any(|&v| !finite(v)) {
            self.reset();
            self.poisoned = true;
            self.refuse(why::NONFINITE_LOGIT);
            return Err(why::NONFINITE_LOGIT);
        }
        self.logits = lg;
        self.stepped = true;
        Ok(&self.logits)
    }

    /// The composition's logits of the last step (GW2 compares them with `step`'s).
    pub fn composed_logits(&self) -> &[f32] {
        &self.states.as_ref().unwrap().logits
    }

    /// `gw_state(w)`: the stream after write `w` of the last step.
    pub fn state(&mut self, w: i32) -> Result<Vec<f32>, i32> {
        if !(0..=12).contains(&w) || !self.stepped {
            self.refuse(why::INDEX);
            return Err(why::INDEX);
        }
        Ok(self.states.as_ref().unwrap().states[w as usize].clone())
    }

    /// `gw_code(l, side, n)`: unit `n`'s code on `side` of block `l`, through `Engine::trace`.
    pub fn code(&mut self, l: i32, side: i32, n: i32) -> Result<Vec<f32>, i32> {
        if !self.core_ok || !(0..=5).contains(&l) || !(0..=1).contains(&side) || !(0..=767).contains(&n) {
            self.refuse(why::INDEX);
            return Err(why::INDEX);
        }
        let (l, side, n) = (l as usize, side as u64, n as usize);
        let st = self.states.as_ref().unwrap();
        let pool = st.tensor(4 + 12 * l + 10 + side as usize);
        let mut out = vec![0f32; self.q];
        self.engine.as_ref().unwrap().trace(pool, l, side, n, &mut out);
        Ok(out)
    }

    /// `gw_hash(l, side, n, j)`: lib.rs's `splitmix` of the key.
    pub fn hash(&mut self, l: i32, side: i32, n: i32, j: i32) -> Result<u64, i32> {
        if !self.core_ok || !(0..=5).contains(&l) || !(0..=1).contains(&side) || !(0..=767).contains(&n) || !(0..=3).contains(&j) {
            self.refuse(why::INDEX);
            return Err(why::INDEX);
        }
        Ok(te::splitmix(key(l as usize, side as u64, n as usize, j as u64)))
    }

    /// `gw_read(n, e)` on the probes `pa` (the vector) and `pb` (the axis): `(out, across)`.
    pub fn read(&mut self, n: i32, e: f32, pa: &[f32], pb: &[f32]) -> Result<(Vec<f32>, Vec<f32>), i32> {
        let ok = (1..=768).contains(&n) && (0.0..=1.0).contains(&e);
        let n = n.max(0) as usize;
        if !ok || pa[..n].iter().chain(&pb[..n]).any(|&v| !finite(v)) || dot_f32(&pb[..n], &pb[..n]) == 0.0 {
            self.refuse(why::PROBE);
            return Err(why::PROBE);
        }
        let (out, across) = read_axis(&pa[..n], &pb[..n], e);
        if out.iter().chain(&across).any(|v| v.is_nan()) {
            self.refuse(why::PROBE);
            return Err(why::PROBE);
        }
        Ok((out, across))
    }

    fn leaf(&mut self, x: f32, f: fn(f32) -> f32) -> f32 {
        if x.is_nan() {
            self.refuse(why::PROBE);
            return 0.0;
        }
        let r = f(x);
        if r.is_nan() {
            self.refuse(why::PROBE);
            return 0.0;
        }
        r
    }
    /// `gw_exp(x)`.
    pub fn exp(&mut self, x: f32) -> f32 {
        self.leaf(x, te::exp_)
    }
    /// `gw_tanh(y)`.
    pub fn tanh(&mut self, y: f32) -> f32 {
        self.leaf(y, te::tanh_)
    }
    /// `gw_gelu(a)`.
    pub fn gelu(&mut self, a: f32) -> f32 {
        self.leaf(a, te::gelu)
    }
    /// `gw_dot(n)` on the probes.
    pub fn dot(&mut self, n: i32, pa: &[f32], pb: &[f32]) -> f32 {
        if !(1..=768).contains(&n) {
            self.refuse(why::PROBE);
            return 0.0;
        }
        let n = n as usize;
        if pa[..n].iter().chain(&pb[..n]).any(|&v| !finite(v)) {
            self.refuse(why::PROBE);
            return 0.0;
        }
        let r = dot_f32(&pa[..n], &pb[..n]);
        if r.is_nan() {
            self.refuse(why::PROBE);
            return 0.0;
        }
        r
    }
}

// ------------------------------------------------------------------------------------------------ sha256, for the pins

const K256: [u32; 64] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

/// SHA-256 (FIPS 180-4), lower-case hex. [`sha256_self_test`] checks NIST's two vectors before any digest is written.
pub fn sha256(data: &[u8]) -> String {
    let mut h: [u32; 8] = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    let bitlen = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while msg.len() % 64 != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bitlen.to_be_bytes());
    let mut w = [0u32; 64];
    for chunk in msg.chunks_exact(64) {
        for i in 0..16 {
            w[i] = u32::from_be_bytes([chunk[4 * i], chunk[4 * i + 1], chunk[4 * i + 2], chunk[4 * i + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16].wrapping_add(s0).wrapping_add(w[i - 7]).wrapping_add(s1);
        }
        let (mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh) = (h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7]);
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let t1 = hh.wrapping_add(s1).wrapping_add(ch).wrapping_add(K256[i]).wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let t2 = s0.wrapping_add(maj);
            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(t1);
            d = c;
            c = b;
            b = a;
            a = t1.wrapping_add(t2);
        }
        for (slot, v) in h.iter_mut().zip([a, b, c, d, e, f, g, hh]) {
            *slot = slot.wrapping_add(v);
        }
    }
    h.iter().map(|x| format!("{x:08x}")).collect()
}

/// NIST's two vectors; a hash that fails either writes no digest.
pub fn sha256_self_test() {
    assert_eq!(sha256(b""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert_eq!(sha256(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn eps_bits() {
        assert_eq!(EPS.to_bits(), 0x3727_C5AC);
    }
    #[test]
    fn sizes() {
        assert_eq!(nfloats(32, 192), 1_209_216);
        assert_eq!(nfloats(16, 192), 1_098_624);
        assert_eq!(nfloats(64, 192), 1_430_400);
        assert_eq!(nfloats(32, 61), 1_158_912);
        assert_eq!(layout(32, 192).len(), NT);
    }
    #[test]
    fn sha() {
        sha256_self_test();
    }
}

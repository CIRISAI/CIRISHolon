//! SPEC_S1X amendment 7: the two modes of lanes C and D's referee (`holon_unify::ripples_c::Tx`).
//!
//! `Kernel`: L1's `l1_sincos` (with section 1's `|x| < 64` check, which marks the record refused), L2's `l2_atan2`, S4's
//! `a_exp` (`atom4::exp_k`) and fdlibm's `__ieee754_log` as transcribed in `ripples_c::ln_fdlibm`. `Platform`: Rust's
//! `sin_cos`, `atan2`, `exp`, `ln`.
use crate::walkx::trig::{l2_atan2, Mode};
use holon_unify::ripples_c::{ln_fdlibm, Tx};

#[derive(Clone, Copy, Debug)]
pub struct Kernel;
#[derive(Clone, Copy, Debug)]
pub struct Platform;

impl Tx for Kernel {
    #[inline]
    fn sincos(&self, x: f64) -> (f64, f64) {
        Mode::Kernel.sin_cos(x)
    }
    #[inline]
    fn atan2p(&self, y: f64, x: f64) -> f64 {
        l2_atan2(y, x)
    }
    #[inline]
    fn exp(&self, x: f64) -> f64 {
        crate::atom4::exp_k(x)
    }
    #[inline]
    fn ln(&self, x: f64) -> f64 {
        ln_fdlibm(x)
    }
}
impl Tx for Platform {
    #[inline]
    fn sincos(&self, x: f64) -> (f64, f64) {
        Mode::Platform.sin_cos(x)
    }
    #[inline]
    fn atan2p(&self, y: f64, x: f64) -> f64 {
        y.atan2(x)
    }
    #[inline]
    fn exp(&self, x: f64) -> f64 {
        x.exp()
    }
    #[inline]
    fn ln(&self, x: f64) -> f64 {
        x.ln()
    }
}

/// ULP distance between two finite f64 of the same sign.
pub fn ulps(a: f64, b: f64) -> u64 {
    let (x, y) = (a.to_bits() as i64, b.to_bits() as i64);
    (x - y).unsigned_abs()
}

// ------------------------------------------------------------------------------------------------ the records (sections 2.8, 3.6)

use crate::walkx::trig;
use holon_unify::ripples_c::{self as rc, Par};
use holon_unify::ripples_d as rd;

pub const NI: usize = 16;
pub const NO: usize = 48;
pub type Out = [f64; NO];
/// `2 pi^2`, correctly rounded (lane D's `Delta^2`).
pub const TWO_PI2: f64 = f64::from_bits(0x4033BD3CC9BE45DE);
/// `ln 3`, correctly rounded (the long ladder's `ln y`).
pub const LN3: f64 = f64::from_bits(0x3FF193EA7AAD030B);

fn int_in(x: f64, lo: i64, hi: i64) -> Option<i64> {
    if x.is_finite() && x == x.trunc() && x >= lo as f64 && x <= hi as f64 { Some(x as i64) } else { None }
}
fn fin(x: f64) -> Option<f64> {
    if x.is_finite() { Some(x) } else { None }
}
fn small(x: f64) -> Option<f64> {
    if x.is_finite() && x.abs() < 64.0 { Some(x) } else { None }
}
pub fn refused() -> Out {
    let mut o = [0.0; NO];
    o[NO - 1] = 1.0;
    o
}
pub const FNS_C: [u32; 15] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
pub const FNS_D: [u32; 4] = [1, 2, 3, 4];

fn par_of(state: u32, a: f64, b: f64, c: f64) -> Option<Par> {
    let mut p = Par::default();
    match state {
        0 => p.p = fin(a)?,
        1 => {
            p.p0 = fin(a)?;
            p.p1 = fin(b)?;
            p.ell = int_in(c, 0, 4096)?;
        }
        3 => {
            let t = fin(a)?;
            if !(t > 0.0) {
                return None;
            }
            p.t = t;
        }
        4 => p.mu = fin(a)?,
        5 => p.r = fin(a)?,
        _ => {}
    }
    Some(p)
}
struct TermIn {
    l: i64,
    m: [i64; 3],
    d: [i64; 3],
    p: bool,
    state: u32,
    vertex: u32,
    rule: i32,
    par: Par,
}
fn term_in(inp: &[f64; NI]) -> Option<TermIn> {
    let l = int_in(inp[0], 2, 2048)?;
    if l % 2 != 0 {
        return None;
    }
    let m = [int_in(inp[1], 0, l - 1)?, int_in(inp[2], 0, l - 1)?, int_in(inp[3], 0, l - 1)?];
    let d = [int_in(inp[4], 0, l - 1)?, int_in(inp[5], 0, l - 1)?, int_in(inp[6], 0, l - 1)?];
    let p = int_in(inp[7], 0, 1)? == 1;
    let state = int_in(inp[8], 0, 6)? as u32;
    let vertex = int_in(inp[9], 0, 1)? as u32;
    let rule = int_in(inp[10], 0, 1)? as i32;
    let par = par_of(state, inp[11], inp[12], inp[13])?;
    Some(TermIn { l, m, d, p, state, vertex, rule, par })
}

/// Lane C's record (section 2.8): `None` for an unknown function; a refused record has every output `+0` and `O47 = 1`.
pub fn eval_c<T: Tx>(tx: &T, f: u32, inp: &[f64; NI], pow3: &[f64; 81]) -> Option<Out> {
    if !FNS_C.contains(&f) {
        return None;
    }
    trig::clear_refused();
    let o = out_c(tx, f, inp, pow3);
    if trig::take_refused() {
        return Some(refused());
    }
    Some(o.unwrap_or_else(refused))
}
fn out_c<T: Tx>(tx: &T, f: u32, inp: &[f64; NI], pow3: &[f64; 81]) -> Option<Out> {
    let mut o = [0.0; NO];
    match f {
        1 => {
            let l = int_in(inp[0], 2, 2048)?;
            if l % 2 != 0 {
                return None;
            }
            let m = [int_in(inp[1], 0, l - 1)?, int_in(inp[2], 0, l - 1)?, int_in(inp[3], 0, l - 1)?];
            let p = int_in(inp[4], 0, 1)? == 1;
            let rule = int_in(inp[5], 0, 1)? as i32;
            let b = rc::band(tx, l, m, p, rule);
            o[0] = b.cone as f64;
            o[1] = b.omega;
            o[2..6].copy_from_slice(&b.q);
            o[6] = b.pp[0][0].0;
            o[7] = b.pp[0][1].0;
            o[8] = b.pp[0][1].1;
            o[9] = b.pp[1][1].0;
        }
        2 => {
            let t = term_in(inp)?;
            let z = rc::term(tx, t.l, t.m, t.d, t.p, t.state, t.vertex, t.rule, &t.par);
            o[0] = z.0;
            o[1] = z.1;
        }
        3 => {
            let t = term_in(inp)?;
            // I15 = b + 32 skip0 + 64 block
            let pk = int_in(inp[15], 0, 1i64 << 52)?;
            let (b, skip0, blk) = (pk % 32, (pk / 32) % 2 == 1, pk / 64);
            if b > 20 {
                return None;
            }
            let n3 = t.l * t.l * t.l;
            let nb = 1i64 << b;
            if blk > (n3 - 1) / nb {
                return None;
            }
            let i0 = blk * nb;
            let n = nb.min(n3 - i0);
            let (mut re, mut im) = (Vec::with_capacity(n as usize), Vec::with_capacity(n as usize));
            for i in i0..i0 + n {
                let z = if skip0 && i == 0 { (0.0, 0.0) } else { rc::term(tx, t.l, rc::index_m(t.l, i), t.d, t.p, t.state, t.vertex, t.rule, &t.par) };
                re.push(z.0);
                im.push(z.1);
            }
            o[0] = rc::cascade(&re);
            o[1] = rc::cascade(&im);
        }
        4 => {
            let l = int_in(inp[0], 2, 2048)?;
            let d = [int_in(inp[1], 0, l - 1)?, int_in(inp[2], 0, l - 1)?, int_in(inp[3], 0, l - 1)?];
            o[0] = rc::scalar(tx, l, d, fin(inp[4])?);
        }
        5 | 6 => {
            let j = int_in(inp[0], 1, 6)? as u32;
            let kappa = small(inp[1])?;
            let dh = [fin(inp[2])?, fin(inp[3])?, fin(inp[4])?];
            // dzero flags: 1 where d_a = 0
            let d = [1 - int_in(inp[5], 0, 1)?, 1 - int_in(inp[6], 0, 1)?, 1 - int_in(inp[7], 0, 1)?];
            let win = int_in(inp[8], 0, 3)? as u32;
            let car = int_in(inp[9], 0, 3)? as u32;
            let m2 = fin(inp[13])?;
            let bi = 3i64.pow(j);
            let total = if car == rc::CAR_WALK { bi * bi * bi } else { bi };
            if f == 5 {
                let m = [int_in(inp[10], 0, bi - 1)?, int_in(inp[11], 0, bi - 1)?, int_in(inp[12], 0, bi - 1)?];
                let (w, x) = rc::alias(tx, j, kappa, d, dh, win, car, m, m2);
                o[0] = w;
                o[1..5].copy_from_slice(&x);
            } else {
                let b = int_in(inp[11], 0, 20)?;
                let nb = 1i64 << b;
                let blk = int_in(inp[10], 0, (total - 1) / nb)?;
                let i0 = blk * nb;
                let n = nb.min(total - i0);
                let mut v: [Vec<f64>; 5] = Default::default();
                for idx in i0..i0 + n {
                    let m = [idx % bi, (idx / bi) % bi, idx / (bi * bi)];
                    let (w, x) = rc::alias(tx, j, kappa, d, dh, win, car, m, m2);
                    v[0].push(w);
                    for c in 0..4 {
                        v[c + 1].push(x[c]);
                    }
                }
                for c in 0..5 {
                    o[c] = rc::cascade(&v[c]);
                }
            }
        }
        7 => {
            let w = fin(inp[0])?;
            o[0] = rc::price_of(w, [fin(inp[1])?, fin(inp[2])?, fin(inp[3])?, fin(inp[4])?]);
        }
        8 => {
            let l = int_in(inp[0], 1, 2187)?;
            let m = [int_in(inp[1], 0, l - 1)?, int_in(inp[2], 0, l - 1)?, int_in(inp[3], 0, l - 1)?];
            let j = int_in(inp[4], 0, 6)? as u32;
            o[0] = rc::lad_sharp(tx, l, m, j, fin(inp[5])?);
        }
        9 => {
            let l = int_in(inp[0], 1, 2187)?;
            let j = int_in(inp[1], 1, 6)? as u32;
            if l % 3i64.pow(j) != 0 {
                return None;
            }
            int_in(inp[4], 0, 2)?; // the axis: the grid is a product, every axis counts alike
            o[0] = rc::nest(l, j, int_in(inp[2], -2187, 2187)?, int_in(inp[3], -2187, 2187)?) as f64;
        }
        10 => {
            let i = int_in(inp[0], 0, 6)? as u32;
            let j = int_in(inp[1], 0, 6)? as u32;
            if i < j {
                return None;
            }
            let oo = int_in(inp[2], -2187, 2187)?;
            let oi = [int_in(inp[3], -2187, 2187)?, int_in(inp[4], -2187, 2187)?, int_in(inp[5], -2187, 2187)?];
            o[0] = rc::bvar(i, j, oo, oi);
        }
        11 => {
            let t = fin(inp[0])?;
            if !(-40.0..=12.0).contains(&t) {
                return None;
            }
            let nmu = int_in(inp[1], 1, 4096)?;
            let nphi = int_in(inp[2], 1, 4096)?;
            let b = int_in(inp[4], 0, 20)?;
            let nb = 1i64 << b;
            let blk = int_in(inp[3], 0, (nmu * nphi - 1) / nb)?;
            let i0 = blk * nb;
            let n = nb.min(nmu * nphi - i0);
            let v: Vec<f64> = (i0..i0 + n).map(|d| rc::sharp_cont(tx, tx.exp(t), rc::direction(tx, nmu, nphi, d))).collect();
            o[0] = rc::cascade(&v);
        }
        12 => {
            let win = int_in(inp[0], 0, 4)? as u32;
            let omega = fin(inp[1])?;
            let n = int_in(inp[2], 0, 8)?;
            let s = fin(inp[3])?;
            let i0 = int_in(inp[4], -1_000_000, 1_000_000)?;
            let dd = int_in(inp[5], 1, 1_000_000)?;
            let npts = int_in(inp[7], 1, 1_000_000)?;
            let i = int_in(inp[6], 0, npts - 1)?;
            let t = (i + i0) as f64 / dd as f64;
            if !(-40.0..=12.0).contains(&t) || !(s.abs() <= 3.0) {
                return None;
            }
            let z = rc::mel_point(tx, win, omega, n, s, i0, dd, i, npts, fin(inp[8])?, fin(inp[9])?);
            o[0] = z.0;
            o[1] = z.1;
        }
        13 => {
            let win = int_in(inp[0], 0, 5)? as u32;
            let nv = [fin(inp[1])?, fin(inp[2])?, fin(inp[3])?];
            let t = fin(inp[4])?;
            let s = fin(inp[5])?;
            let ilo = int_in(inp[6], -40, 40)?;
            let ihi = int_in(inp[7], ilo, 40)?;
            if !(-12.0..=12.0).contains(&t) || !(s.abs() <= 3.0) {
                return None;
            }
            o[0] = rc::ladder_point(tx, pow3, fin(inp[8])?, win, nv, t, s, ilo, ihi, fin(inp[9])?);
        }
        14 => {
            let x = inp[0];
            if !rc::ln_ok(x) {
                return None;
            }
            o[0] = tx.ln(x);
        }
        15 => {
            let x = fin(inp[0])?;
            let t = fin(inp[1])?;
            if !(t > 0.0) || !((x / t).abs() <= 700.0) {
                return None;
            }
            o[0] = rc::fermi(tx, x, t);
        }
        _ => return None,
    }
    Some(o)
}

/// Lane D's tables: `KTAB` rule 0, rule 1, and `KBLD`.
pub struct TablesD {
    pub ktab: [rd::Table; 2],
    pub kbld: rd::Table,
}
impl TablesD {
    pub fn new() -> TablesD {
        TablesD { ktab: [rd::kernel_table(0), rd::kernel_table(1)], kbld: rd::kernel_build(false) }
    }
}
impl Default for TablesD {
    fn default() -> Self {
        Self::new()
    }
}
/// Lane D's record (section 3.6).
pub fn eval_d<T: Tx>(tx: &T, f: u32, inp: &[f64; NI], tabs: &TablesD, device: bool) -> Option<Out> {
    if !FNS_D.contains(&f) {
        return None;
    }
    trig::clear_refused();
    let o = out_d(tx, f, inp, tabs, device);
    if trig::take_refused() {
        return Some(refused());
    }
    Some(o.unwrap_or_else(refused))
}
fn put(o: &mut Out, at: usize, m: &rc::M2) {
    for i in 0..2 {
        for j in 0..2 {
            o[at + 4 * i + 2 * j] = m[i][j].0;
            o[at + 4 * i + 2 * j + 1] = m[i][j].1;
        }
    }
}
fn out_d<T: Tx>(tx: &T, f: u32, inp: &[f64; NI], tabs: &TablesD, device: bool) -> Option<Out> {
    let mut o = [0.0; NO];
    match f {
        1 => {
            let r = int_in(inp[0], 0, 2)? as usize;
            let q = [small(inp[1])?, small(inp[2])?, small(inp[3])?];
            let src = int_in(inp[4], 0, 1)?;
            if device && src == 1 {
                return None;
            }
            let t = if src == 0 { &tabs.ktab[0] } else { &tabs.kbld };
            let (u, m) = rd::ucheck(tx, t, r, q);
            put(&mut o, 0, &u);
            put(&mut o, 8, &m);
        }
        2 => {
            let j = int_in(inp[0], 1, 5)? as u32;
            let base = int_in(inp[1], 1, 3)?;
            if base == 2 {
                return None;
            }
            let rule = int_in(inp[2], 0, 1)? as usize;
            let src = int_in(inp[3], 0, 1)?;
            if device && src == 1 {
                return None;
            }
            let t = if src == 1 { &tabs.kbld } else { &tabs.ktab[rule] };
            let total = 18i64.pow(j);
            let b = int_in(inp[5], 0, 20)?;
            let nb = 1i64 << b;
            let blk = int_in(inp[4], 0, (total - 1) / nb)?;
            let s0 = blk * nb;
            let n = nb.min(total - s0);
            let (terms, ws, big, beyond) = rd::dsum_terms(t, j, base, s0 as u64, n as u64);
            o[0] = rc::cascade(&terms);
            o[1] = rc::cascade(&ws);
            o[2] = big as f64;
            o[3] = rc::cascade(&beyond);
        }
        3 => {
            let win = int_in(inp[0], 0, 5)? as u32;
            let form = int_in(inp[1], 0, 1)? as u32;
            let k = fin(inp[2])?;
            let nv = [fin(inp[3])?, fin(inp[4])?, fin(inp[5])?];
            let nw = fin(inp[6])?;
            let nt = int_in(inp[7], 1, 5)? as usize;
            let j0 = int_in(inp[8], 1, 5)? as u32;
            let q: Vec<f64> = (0..nt).map(|i| fin(inp[9 + i])).collect::<Option<Vec<f64>>>()?;
            let pt = int_in(inp[14], -1, 6)?;
            let xth = fin(inp[15])?;
            if !(k.abs() <= 8.0) {
                return None;
            }
            let (p, d2) = rd::spec(tx, win, form, &q, j0, nw, k, nv, xth, TWO_PI2, if pt < 0 { None } else { Some(pt as u32) });
            o[0] = p;
            o[1] = d2;
        }
        4 => {
            let rho = int_in(inp[0], 0, 255)? as u64;
            let j = int_in(inp[1], 1, 6)? as u64;
            let p = fin(inp[2])?;
            let b0 = int_in(inp[3], 0, (1i64 << 40) - 1)? as u64;
            let nb = int_in(inp[4], 1, 1 << 20)? as u64;
            let plant = int_in(inp[5], 0, 1)? == 1;
            let (mut ones, mut coll) = (0u64, 0u64);
            for b in b0..b0 + nb {
                let bb = if plant && j == 1 && b == 33 { 0 } else { b };
                if plant && j == 1 && b == 33 {
                    coll += 1;
                }
                if rd::draw(rd::key(rho, j, bb), p) {
                    ones += 1;
                }
            }
            o[0] = ones as f64;
            o[1] = coll as f64;
        }
        _ => return None,
    }
    Some(o)
}

// ------------------------------------------------------------------------------------------------ the pins (section 6)

/// FNV-1a 64 over the little-endian bytes of a sequence of f64.
pub fn fnv(vals: impl IntoIterator<Item = f64>) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for v in vals {
        for b in v.to_bits().to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x100000001b3);
        }
    }
    h
}
pub fn hx(v: f64) -> String {
    format!("\"{:016x}\"", v.to_bits())
}
/// A batch of records: explicit, or a sweep of one base record over an index (`kind` `m`: `I1..I3 = index_m(I0, i)`;
/// `alias`: `I10..I12` the alias index of `3^I0`; `idx`: `I[at] = i`).
pub struct Batch {
    pub f: u32,
    pub recs: Vec<[f64; NI]>,
    pub sweep: Option<(&'static str, usize, i64, i64)>,
}
impl Batch {
    pub fn records(&self) -> Vec<[f64; NI]> {
        match self.sweep {
            None => self.recs.clone(),
            Some((kind, at, i0, n)) => {
                let base = self.recs[0];
                (i0..i0 + n)
                    .map(|i| {
                        let mut r = base;
                        match kind {
                            "m" => {
                                let l = base[0] as i64;
                                let m = rc::index_m(l, i);
                                r[1] = m[0] as f64;
                                r[2] = m[1] as f64;
                                r[3] = m[2] as f64;
                            }
                            "alias" => {
                                let bi = 3i64.pow(base[0] as u32);
                                r[10] = (i % bi) as f64;
                                r[11] = ((i / bi) % bi) as f64;
                                r[12] = (i / (bi * bi)) as f64;
                            }
                            _ => r[at] = i as f64,
                        }
                        r
                    })
                    .collect()
            }
        }
    }
}
/// Writes one lane's pins: every batch split into calls of at most 128 records, each with its outputs' digest, its refusal
/// count and the first record's outputs.
pub fn write_batches(out: &mut String, name: &str, batches: &[Batch], eval: &dyn Fn(u32, &[f64; NI]) -> Out) {
    out.push_str(&format!("{{\"name\":\"{name}\",\"calls\":["));
    let mut first_call = true;
    for b in batches {
        let recs = b.records();
        for chunk_start in (0..recs.len()).step_by(128) {
            let chunk = &recs[chunk_start..(chunk_start + 128).min(recs.len())];
            let outs: Vec<Out> = chunk.iter().map(|r| eval(b.f, r)).collect();
            let nref = outs.iter().filter(|o| o[NO - 1] != 0.0).count();
            let dig = fnv(outs.iter().flat_map(|o| o.iter().copied()));
            if !first_call {
                out.push(',');
            }
            first_call = false;
            let ins = match b.sweep {
                None => format!("\"recs\":[{}]", chunk.iter().map(|r| format!("[{}]", r.iter().map(|v| hx(*v)).collect::<Vec<_>>().join(","))).collect::<Vec<_>>().join(",")),
                Some((kind, at, i0, _)) => format!(
                    "\"base\":[{}],\"sweep\":{{\"kind\":\"{kind}\",\"at\":{at},\"i0\":{},\"n\":{}}}",
                    b.recs[0].iter().map(|v| hx(*v)).collect::<Vec<_>>().join(","),
                    i0 + chunk_start as i64,
                    chunk.len()
                ),
            };
            out.push_str(&format!(
                "{{\"fn\":{},{ins},\"digest\":\"{:016x}\",\"refused\":{nref},\"first\":[{}]}}",
                b.f,
                dig,
                outs[0].iter().map(|v| hx(*v)).collect::<Vec<_>>().join(",")
            ));
        }
    }
    out.push_str("]}");
}

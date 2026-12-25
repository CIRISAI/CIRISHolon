//! R45, KR: the cut by cost (REASON.md part 6.3, row "KR the cut by cost").
//!
//! KQ ([`crate::nprune`]) removes whole contexts in KN's order, the least `n(s)` first. KR removes them in the order of
//! what each costs the training text for each byte of the file it frees, and hands that order to KQ's own build
//! ([`crate::nprune::build_with_order`]): the returns of the counts, the discounts set again from the cut table's counts
//! of counts, the second file of plain counts at 0 to 3 bytes of context, the place rule and the exact scan for the
//! shortest prefix within the budget are KQ's, unchanged.
//!
//! **The cost**, formed once on the uncut table `t` (order `C`). For a context `s` of length `l` (1 to `C`) and `s'`,
//! `s` less its oldest (first) byte:
//!
//! ```text
//! cost(s) = sum over x with n(s, x) > 0 of n(s, x) (log2 K_l(x | s) - log2 K_{l-1}(x | s'))
//! ```
//!
//! `n` the table's plain counts. `K_l(. | s)` is nescape's reading K ([`crate::nescape::Escape`], its `kneser_ney`) of
//! the table taken to length `l` (`t.upto(l)`) with `s` as the longest context: length `l` on the plain counts with the
//! discounts `disc_raw[l]` (from level `l`'s own counts of counts), every length `j` under it on the continuation counts
//! with the discounts `disc_cont[j]` (from the continuation counts' counts of counts at `j`), `p_{-1} = 1/256`.
//! `K_{l-1}(. | s')` is the same reading of `t.upto(l - 1)`: length `l - 1` on the plain counts with `disc_raw[l - 1]`,
//! the lengths under it on the continuation counts with `disc_cont[j]`. That is "as the uncut table reads them": the
//! continuation counts at length `j` are built from level `j + 1` alone and the discounts of a length from that
//! length's own counts, so `Escape::new(&t.upto(l))` and `Escape::new(&t)` hold the same `disc_raw[0..=l]`,
//! `disc_cont[0..l]` and continuation levels `0..l`; none of the cut's discounts set again enters the cost. The sum is
//! the bits the training text pays at the places of `s` (every place `j >= l` whose last `l` bytes are `s`) when its
//! reading falls from the table taken to `l` to the table taken to `l - 1`; it is under zero where the shorter reading
//! reads those places better.
//!
//! The cost is formed in one pass a length ([`k_plain`]): `Q_j(x | u)`, K on continuation counts with `u` as the top,
//! at every entry of the continuation table, lengths from 0 up, and `K_l(x | s)` at every entry of the plain table on
//! top of `Q_{l-1}(x | s')`. Every lookup lands on an entry: `(s, x)` counted at `l` means `s[0] s' x` occurs, so
//! `(s', x)` is an entry of the continuation counts at `l - 1`, and likewise down. Each value is formed by the
//! operations of nescape's `kneser_ney` in their order, so `K_l(x | s)` is nescape's probability bit for bit (a test
//! checks it at every entry of a made table).
//!
//! **The bytes** `bytes(s)`: what the context's record and its entries take in the first KNT1 file by ntable's packing
//! rule ([`crate::ntable::layout`]): the key (`key_width(l)`, 4 or 8), its start (4), its sum (`tw_l`), and for each of
//! its entries a byte and a count (`1 + cw_l`). `tw_l` and `cw_l` are the widths of the uncut table's first file (K's
//! counts on the uncut table, [`crate::nprune::k_counts`]: continuation counts under `C`, plain at `C`); the cut's own
//! widths depend on the cut, and the uncut ones are taken. The entries counted are the context's entries in that file.
//! The padding of each array to a multiple of 8 is not a context's. A context with no entry in the first file (the
//! text's first place alone gives it a plain count) takes 0 bytes: its removal changes neither file nor reading, and it
//! goes first once removable (its ratio is taken as minus infinity).
//!
//! **The order** ([`Remover`]): a context is removable when no kept context one byte longer ends in it; every context
//! of length `C` is removable at the start, and a shorter one becomes removable when its last kept child goes. Of the
//! removable contexts the one with the least `cost(s) / bytes(s)` goes first (`f64::total_cmp`); ties: the least
//! `n(s)`, then the longest, then the least key. The whole sequence is formed, every context of lengths 1 to `C`;
//! the stop is KQ's scan on it, so the sequence does not depend on where it stops.
//!
//! Arithmetic is f64.

use crate::nescape::{continuation, Disc};
use crate::nprune::{self, suffix, Built, Kq};
use crate::ntable::{self, key_width, width, Level, NTable, CMAX};
use crate::sha256;
use std::path::{Path, PathBuf};
use std::cmp::{Ordering, Reverse};
use std::collections::BinaryHeap;

/// K's `gamma(s)` of context `i` of `lev` with `disc`, nescape's operations in their order.
#[inline]
fn gamma(lev: &Level, i: usize, disc: &Disc) -> f64 {
    let mut ni = [0u64; 3];
    for k in lev.start[i] as usize..lev.start[i + 1] as usize {
        ni[(lev.count[k].min(3) - 1) as usize] += 1;
    }
    disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64
}

/// The index of the entry `(key, x)` in `lev`.
#[inline]
pub fn entry_of(lev: &Level, key: u64, x: u8) -> Option<usize> {
    let i = lev.find(key)?;
    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
    lev.byte[a..b].binary_search(&x).ok().map(|k| a + k)
}

/// One level of K on top of `lower`: at each entry `(u, x)` of `lev`, `(max(a - D(a), 0) + gamma(u) lower(u', x)) / a(u)`.
fn k_level(lev: &Level, disc: &Disc, l: usize, mut lower: impl FnMut(u64, u8) -> f64) -> Vec<f64> {
    let mut v = vec![0f64; lev.byte.len()];
    for i in 0..lev.ctx.len() {
        let g = gamma(lev, i, disc);
        let nf = lev.total[i] as f64;
        let sp = suffix(lev.ctx[i], l);
        for k in lev.start[i] as usize..lev.start[i + 1] as usize {
            let x = lev.byte[k];
            let cnt = lev.count[k];
            let ax = (cnt as f64 - disc.of_count(cnt)).max(0.0);
            let p = if l == 0 { 1.0 / 256.0 } else { lower(sp, x) };
            v[k] = (ax + g * p) / nf;
        }
    }
    v
}

/// `K_l(x | s)` at every entry `(s, x)` of every level `l` of `t`: reading K of `t.upto(l)` with `s` as the longest
/// context, bit for bit nescape's.
pub fn k_plain(t: &NTable) -> Vec<Vec<f64>> {
    let c = t.order();
    let cont = continuation(t);
    let mut q: Vec<Vec<f64>> = Vec::with_capacity(c);
    for j in 0..c {
        let d = Disc::of(&cont[j]);
        let v = {
            let (below, qb) = (if j > 0 { Some(&cont[j - 1]) } else { None }, q.last());
            k_level(&cont[j], &d, j, |sp, x| {
                let k = entry_of(below.unwrap(), sp, x).expect("a continuation entry's suffix holds the byte");
                qb.unwrap()[k]
            })
        };
        q.push(v);
    }
    (0..=c)
        .map(|l| {
            let d = Disc::of(&t.levels[l]);
            k_level(&t.levels[l], &d, l, |sp, x| {
                let k = entry_of(&cont[l - 1], sp, x).expect("a counted entry's suffix holds the byte");
                q[l - 1][k]
            })
        })
        .collect()
}

/// `cost(s)` at every context of lengths 1 to `C` (index `[l][i]` on `t.levels[l]`; length 0 holds zeros) from `kp`,
/// the values of [`k_plain`].
pub fn cost_from(t: &NTable, kp: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let c = t.order();
    let mut out = vec![vec![0f64; t.levels[0].ctx.len()]];
    for l in 1..=c {
        let lev = &t.levels[l];
        let mut v = vec![0f64; lev.ctx.len()];
        for i in 0..lev.ctx.len() {
            let sp = suffix(lev.ctx[i], l); // s', its oldest byte dropped
            let mut s = 0f64;
            for k in lev.start[i] as usize..lev.start[i + 1] as usize {
                let x = lev.byte[k];
                let k1 = entry_of(&t.levels[l - 1], sp, x).expect("the shorter context holds the byte");
                s += lev.count[k] as f64 * (kp[l][k].log2() - kp[l - 1][k1].log2());
            }
            v[i] = s;
        }
        out.push(v);
    }
    out
}

/// The widths `(kw, tw, cw)` of each length of the uncut table's first file.
pub type Widths = Vec<(usize, usize, usize)>;

/// `bytes(s)` at every context of lengths 0 to `C` (index on `t.levels[l]`), and the widths taken.
pub fn bytes_of(t: &NTable) -> (Vec<Vec<usize>>, Widths) {
    let kc = nprune::k_counts(t);
    let mut ws = Vec::new();
    let b = (0..=t.order())
        .map(|l| {
            let lev = &kc[l];
            let kw = key_width(l);
            let tw = width(lev.total.iter().copied().max().unwrap_or(0));
            let cw = width(lev.count.iter().copied().max().unwrap_or(0) as u64);
            ws.push((kw, tw, cw));
            t.levels[l]
                .ctx
                .iter()
                .map(|&key| match lev.find(key) {
                    Some(i) => kw + 4 + tw + (lev.start[i + 1] - lev.start[i]) as usize * (1 + cw),
                    None => 0,
                })
                .collect()
        })
        .collect();
    (b, ws)
}

/// `cost(s) / bytes(s)`, minus infinity where the context takes no byte.
pub fn ratio_of(cost: &[Vec<f64>], bytes: &[Vec<usize>]) -> Vec<Vec<f64>> {
    cost.iter()
        .zip(bytes)
        .map(|(c, b)| c.iter().zip(b).map(|(&c, &b)| if b == 0 { f64::NEG_INFINITY } else { c / b as f64 }).collect())
        .collect()
}

/// A removable context with its key of the order.
#[derive(Clone, Copy, Debug)]
pub struct Cand {
    pub r: f64,
    pub n: u64,
    pub lf: u8,
    pub key: u64,
    pub l: u32,
    pub i: u32,
}

impl Ord for Cand {
    fn cmp(&self, o: &Self) -> Ordering {
        self.r.total_cmp(&o.r).then(self.n.cmp(&o.n)).then(self.lf.cmp(&o.lf)).then(self.key.cmp(&o.key))
    }
}
impl PartialOrd for Cand {
    fn partial_cmp(&self, o: &Self) -> Option<Ordering> {
        Some(self.cmp(o))
    }
}
impl PartialEq for Cand {
    fn eq(&self, o: &Self) -> bool {
        self.cmp(o) == Ordering::Equal
    }
}
impl Eq for Cand {}

/// The order of removals as it is formed: the kept children of each context, the contexts gone, the removable ones.
pub struct Remover<'a> {
    t: &'a NTable,
    c: usize,
    /// `par[l][i]`: the index at `l - 1` of `s'` (lengths 2 to `C`).
    par: Vec<Vec<u32>>,
    kids: Vec<Vec<u32>>,
    pub done: Vec<Vec<bool>>,
    ratio: Vec<Vec<f64>>,
    heap: BinaryHeap<Reverse<Cand>>,
    pub gone: usize,
}

impl<'a> Remover<'a> {
    pub fn new(t: &'a NTable, ratio: Vec<Vec<f64>>) -> Remover<'a> {
        let c = t.order();
        let mut par: Vec<Vec<u32>> = vec![Vec::new(); c + 1];
        let mut kids: Vec<Vec<u32>> = t.levels.iter().map(|l| vec![0u32; l.ctx.len()]).collect();
        for l in 2..=c {
            par[l] = t.levels[l]
                .ctx
                .iter()
                .map(|&key| t.levels[l - 1].find(suffix(key, l)).expect("a context's suffix is counted") as u32)
                .collect();
            for &j in &par[l] {
                kids[l - 1][j as usize] += 1;
            }
        }
        let done = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
        let mut r = Remover { t, c, par, kids, done, ratio, heap: BinaryHeap::new(), gone: 0 };
        r.fill();
        r
    }

    /// No kept context one byte longer ends in context `i` of length `l`, and it is kept.
    #[inline]
    fn removable(&self, l: usize, i: usize) -> bool {
        !self.done[l][i] && self.kids[l][i] == 0
    }

    #[inline]
    fn cand(&self, l: usize, i: usize) -> Cand {
        Cand {
            r: self.ratio[l][i],
            n: self.t.levels[l].total[i],
            lf: (CMAX - l) as u8,
            key: self.t.levels[l].ctx[i],
            l: l as u32,
            i: i as u32,
        }
    }

    fn fill(&mut self) {
        self.heap.clear();
        for l in 1..=self.c {
            for i in 0..self.t.levels[l].ctx.len() {
                if self.removable(l, i) {
                    let cd = self.cand(l, i);
                    self.heap.push(Reverse(cd));
                }
            }
        }
    }

    /// The ratios replaced (the cost formed again): the removable contexts ordered by the new ones from here on.
    pub fn reprice(&mut self, ratio: Vec<Vec<f64>>) {
        self.ratio = ratio;
        self.fill();
    }

    /// The next context removed, `(l, i)`.
    pub fn next(&mut self) -> Option<(usize, usize)> {
        while let Some(Reverse(cd)) = self.heap.pop() {
            let (l, i) = (cd.l as usize, cd.i as usize);
            if self.done[l][i] {
                continue;
            }
            self.done[l][i] = true;
            self.gone += 1;
            if l >= 2 {
                let j = self.par[l][i] as usize;
                self.kids[l - 1][j] -= 1;
                if self.kids[l - 1][j] == 0 {
                    let cd = self.cand(l - 1, j);
                    self.heap.push(Reverse(cd));
                }
            }
            return Some((l, i));
        }
        None
    }

    /// The tuple KQ's build reads for context `i` of length `l`.
    pub fn tuple(&self, l: usize, i: usize) -> (u64, u8, u32, u32) {
        (self.t.levels[l].total[i], (CMAX - l) as u8, l as u32, i as u32)
    }
}

/// The whole order of removals by `ratio`: every context of lengths 1 to `C` once.
pub fn removal_order(t: &NTable, ratio: Vec<Vec<f64>>) -> Vec<(u64, u8, u32, u32)> {
    let mut r = Remover::new(t, ratio);
    let mut out = Vec::new();
    while let Some((l, i)) = r.next() {
        out.push(r.tuple(l, i));
    }
    out
}

/// A built cut by cost: KQ's build on KR's order, with the costs, the bytes and the widths that made the order.
pub struct KrBuilt {
    pub built: Built,
    pub order: Vec<(u64, u8, u32, u32)>,
    pub cost: Vec<Vec<f64>>,
    pub bytes: Vec<Vec<usize>>,
    pub widths: Widths,
}

/// The cost, the bytes and the order on the uncut table `t`.
pub fn order_of(t: &NTable) -> (Vec<(u64, u8, u32, u32)>, Vec<Vec<f64>>, Vec<Vec<usize>>, Widths) {
    let cost = {
        let kp = k_plain(t);
        cost_from(t, &kp)
    };
    let (bytes, widths) = bytes_of(t);
    let order = removal_order(t, ratio_of(&cost, &bytes));
    (order, cost, bytes, widths)
}

/// KR's cut of the uncut table `t` (order `C`) within `budget` bytes, the two files together.
pub fn build(t: &NTable, budget: usize) -> Result<KrBuilt, String> {
    let (order, cost, bytes, widths) = order_of(t);
    let built = nprune::build_with_order(t, budget, &order)?;
    Ok(KrBuilt { built, order, cost, bytes, widths })
}

// ---------------------------------------------------------------------------------------------------------------
// Printed with no bar: the cost formed again on the cut as it stands.

/// K on the cut's first file with the context of length `j` and key `key` as the top, for byte `x`; `r` holds the
/// values at the first file's entries of lengths under `j + 1` (as [`costs_on_cut`] forms them).
fn chain(kq: &Kq, r: &[Vec<f64>], j: isize, key: u64, x: u8) -> f64 {
    if j < 0 {
        return 1.0 / 256.0;
    }
    let ju = j as usize;
    let lev = &kq.first.levels[ju];
    match lev.find(key) {
        None => chain(kq, r, j - 1, suffix(key, ju), x),
        Some(i) => {
            let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
            match lev.byte[a..b].binary_search(&x) {
                Ok(k) => r[ju][a + k],
                Err(_) => {
                    let g = gamma(lev, i, &kq.disc[ju]);
                    (0.0 + g * chain(kq, r, j - 1, suffix(key, ju), x)) / lev.total[i] as f64
                }
            }
        }
    }
}

/// The cost formed again on a cut: for every kept context `s` of length `l` of `t` (`removed[l][i]` false), the same
/// sum of `n(s, x)` (the whole file's plain counts) with both readings the cut's own (its revised counts and its
/// discounts set again, the first file alone): `s` as the top against `s'` as the top. Removed contexts hold NaN.
pub fn costs_on_cut(t: &NTable, kq: &Kq, removed: &[Vec<bool>]) -> Vec<Vec<f64>> {
    let c = t.order();
    let mut r: Vec<Vec<f64>> = Vec::with_capacity(c + 1);
    for j in 0..=c {
        let v = {
            let rr = &r;
            k_level(&kq.first.levels[j], &kq.disc[j], j, |sp, x| chain(kq, rr, j as isize - 1, sp, x))
        };
        r.push(v);
    }
    let mut out = vec![vec![0f64; t.levels[0].ctx.len()]];
    for l in 1..=c {
        let lev = &t.levels[l];
        out.push(
            (0..lev.ctx.len())
                .map(|i| {
                    if removed[l][i] {
                        return f64::NAN;
                    }
                    let (key, sp) = (lev.ctx[i], suffix(lev.ctx[i], l));
                    let mut s = 0f64;
                    for k in lev.start[i] as usize..lev.start[i + 1] as usize {
                        let x = lev.byte[k];
                        s += lev.count[k] as f64
                            * (chain(kq, &r, l as isize, key, x).log2() - chain(kq, &r, l as isize - 1, sp, x).log2());
                    }
                    s
                })
                .collect(),
        );
    }
    out
}

/// The order with the cost formed again after each of `parts` equal parts of the first `m` removals (the cost formed
/// once gives the first part; after part `p` the cut as it stands, KQ's [`nprune::cut_with`], gives the cost for the
/// next), the last cost serving to the end. Returns the order and the removals at which the cost was formed again.
pub fn reformed_order(t: &NTable, m: usize, parts: usize) -> (Vec<(u64, u8, u32, u32)>, Vec<usize>) {
    let (_, cost, bytes, _) = order_of(t);
    let kc = nprune::k_counts(t);
    let mut rem = Remover::new(t, ratio_of(&cost, &bytes));
    let mut out = Vec::new();
    let mut at = Vec::new();
    for p in 1..=parts {
        let target = m * p / parts;
        while out.len() < target {
            let Some((l, i)) = rem.next() else { break };
            out.push(rem.tuple(l, i));
        }
        let removed = rem.done.clone();
        let kq = nprune::cut_with(t, &kc, &removed);
        let cost = costs_on_cut(t, &kq, &removed);
        rem.reprice(ratio_of(&cost, &bytes));
        at.push(out.len());
    }
    while let Some((l, i)) = rem.next() {
        out.push(rem.tuple(l, i));
    }
    (out, at)
}

// ---------------------------------------------------------------------------------------------------------------
// Part (ii) of a reproduction: the two files written to disk and read back from their bytes alone.

/// A cut's two files on disk: their paths, sizes and sha256.
pub struct Files {
    pub first_path: PathBuf,
    pub plain_path: PathBuf,
    pub first_bytes: usize,
    pub plain_bytes: usize,
    pub first_sha: String,
    pub plain_sha: String,
}

/// Packs `kq`'s first file (lengths 0 to `C`, [`crate::ntable::pack`]) and second file (lengths 0 to 3) and writes
/// them to `dir` as `<tag>_first.knt` and `<tag>_plain.knt`.
pub fn write_files(kq: &Kq, dir: &Path, tag: &str) -> Result<Files, String> {
    std::fs::create_dir_all(dir).map_err(|e| format!("{}: {e}", dir.display()))?;
    let first_path = dir.join(format!("{tag}_first.knt"));
    let plain_path = dir.join(format!("{tag}_plain.knt"));
    let (fb, pb) = (ntable::pack(&kq.first, kq.c), ntable::pack(&kq.plain, kq.plain.order()));
    std::fs::write(&first_path, &fb).map_err(|e| format!("{}: {e}", first_path.display()))?;
    std::fs::write(&plain_path, &pb).map_err(|e| format!("{}: {e}", plain_path.display()))?;
    Ok(Files {
        first_bytes: fb.len(),
        plain_bytes: pb.len(),
        first_sha: sha256::hex(&fb),
        plain_sha: sha256::hex(&pb),
        first_path,
        plain_path,
    })
}

/// Each window's mean bits at `starts` of `text`, read from the two files on disk alone: their bytes read from the
/// paths, opened by [`nprune::KqFiles`] (the discounts formed again from the files' counts,
/// [`nprune::InPlace::discounts`]) and read by [`nprune::KqFiles::window_bits`]. Nothing but the paths is given.
pub fn read_files(first_path: &Path, plain_path: &Path, text: &[u8], starts: &[usize]) -> Result<Vec<f64>, String> {
    let fb = std::fs::read(first_path).map_err(|e| format!("{}: {e}", first_path.display()))?;
    let pb = std::fs::read(plain_path).map_err(|e| format!("{}: {e}", plain_path.display()))?;
    let files = nprune::KqFiles::open(fb, pb)?;
    Ok(starts.iter().map(|&s| ntable::mean(&files.window_bits(text, s))).collect())
}

/// [`write_files`] then [`read_files`] on the paths written: the files and each window's mean bits read from them.
pub fn reread(kq: &Kq, dir: &Path, tag: &str, text: &[u8], starts: &[usize]) -> Result<(Files, Vec<f64>), String> {
    let f = write_files(kq, dir, tag)?;
    let win = read_files(&f.first_path, &f.plain_path, text, starts)?;
    Ok((f, win))
}

/// The worst window's `|a - b|` and the means' `|mean a - mean b|`.
pub fn gaps(a: &[f64], b: &[f64]) -> (f64, f64) {
    assert_eq!(a.len(), b.len(), "two readings of different windows");
    let worst = a.iter().zip(b).map(|(x, y)| (x - y).abs()).fold(0f64, f64::max);
    let mean = |v: &[f64]| v.iter().sum::<f64>() / v.len() as f64;
    (worst, (mean(a) - mean(b)).abs())
}

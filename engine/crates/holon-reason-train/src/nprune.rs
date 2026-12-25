//! R43, KQ: the cut made for the reading (REASON.md part 6.3, row "KQ the cut made for the reading").
//!
//! A table of [`crate::ntable`] at lengths 0 to `C` is read by reading K of [`crate::nescape`] (Kneser and Ney's,
//! interpolated and modified as Chen and Goodman state it). K reads one count at each entry: at length `C` the table's
//! own `n(s, x)`, at each shorter length the continuation count (the number of different bytes `y` with
//! `n(y s', x) > 0`, [`crate::nescape::continuation`]). [`k_counts`] gives those counts on the uncut table.
//!
//! **The set removed.** Every context of length 1 to `C` of the uncut table in KN's order of whole contexts
//! ([`context_order`], the order of lane/kn's `ntable::cut_contexts`, copied here as [`cut_contexts`]): least `n(s)`
//! first, the longest first on a tie, then by place (length, key). A prefix of `m` of that order is removed. Length 0
//! is never removed. The order keeps the closure the row states: a context `y s'` has `n(y s') <= n(s')` (every
//! place where `y s'` is followed by a byte is a place where `s'` is), and on a tie the longer comes first, so every
//! longer context that ends in a removed context comes before it in the order. [`order_breaks`] counts the pairs
//! where it does not; a nonzero count stops the build (a row problem).
//!
//! **The revision** ([`revise`]): lengths from `C` down to 1; for each removed context `s` of length `l` and each of its
//! entries `(s, x)` with the count `a(s, x)` K reads there (already revised by the returns from length `l + 1`),
//! `a(s', x) += a(s, x) - 1` at `s'`, `s` without its first (earliest) byte. The entry `(s', x)` is there to receive:
//! `a(s, x) > 0` gives `n(s, x) > 0`, so `s` is one `y` of `(s', x)`'s continuation count. The removed context's
//! entries leave the table; a kept context keeps `a(s, .)` as revised, and its `a(s)` is the sum of its revised counts.
//!
//! **The size.** The cut is two KNT1 files ([`crate::ntable::pack`]): the first holds the counts K reads after the
//! revision at lengths 0 to `C`; the second the plain counts `n(s, x)` of the uncut table at lengths 0 to 3 (never cut).
//! The bytes held are the two files' together. The revised counts change a level's widths (a count or a sum that
//! crosses 256 or 65,536 widens its array), so the size is not monotone in `m` in general. [`find_prefix`] therefore
//! takes no bisection: it removes the contexts one at a time in the order, keeps each level's number of contexts, of
//! entries, and of counts and sums at or over 256 and 65,536 (which fix the widths), forms the first file's size with
//! [`crate::ntable::layout`] after every removal, and stops at the first `m` whose two files together are within the
//! budget: the shortest prefix, exactly. Applying the returns in the order instead of by length gives the same counts:
//! when `s` is removed every longer context ending in it is already removed (the closure), so `a(s, .)` is final; the
//! build checks the two equal and the first file's packed size equal to the scan's.
//!
//! **The discounts** of each length of the first file are set again from its own counts of counts `n1..n4` (the
//! revised counts of the kept entries) by [`crate::nescape::Disc::of`], with its rule for discounts out of range (kept
//! as the formula gives them; the plain form at a length only where they would leave some context with `gamma(s) <= 0`,
//! lane/ke at 94726a7dd); the second file's from its own (the uncut table's plain counts, KE's `disc_raw`).
//! [`InPlace::discounts`] forms the same rule from a file alone.
//!
//! **The reading** ([`dist_with`]): at a place with `h` bytes known, `h >= C`, lengths 0 to `C` are read on the first
//! file, each by K's formula `p_l = (max(a(s, x) - D(a(s, x)), 0) + gamma(s) p_{l-1}) / a(s)`, `gamma(s) = D1 N1(s) +
//! D2 N2(s) + D3+ N3+(s)`, `p_{-1} = 1/256`; a context not in the file passes `p_{l-1}` on unchanged, so the longest
//! kept context is the top. At `h` under `C`: for `h` of 0 to 3 the top is length `h` read on the second file's plain
//! counts with their discounts, every length under it on the first file; for `h` of 4 to `C - 1` the top is length `h`
//! read on the first file as it stands. The arithmetic is nescape's K, operation for operation, so with nothing
//! removed the reading is nescape's K on the uncut table bit for bit at every place with `h >= C` and with `h <= 3`;
//! at `h` of 4 to `C - 1` nescape reads the top on plain counts and KQ on the first file's continuation counts.
//!
//! **The text's first place.** The returns turn the continuation counts at length `l` into plain counts only where
//! every occurrence of `s' x` has a byte before it. The occurrence at the text's first place has none: with every
//! context of length `C` removed, the revised count at length `C - 1` is `n(s', x)` at every entry but one, the entry
//! `(text[0 .. C-1], text[C-1])`, where it is `n - 1` (and the entry is absent when `n = 1`). The row's sentence
//! "with every context of a length removed the shorter length holds its own plain counts" holds at every other entry.
//!
//! Arithmetic is f64; counts are u32 and sums u64.

use crate::nescape::{continuation, Disc, DiscForm};
use crate::ntable::{self, ctx_key, layout, Level, LevelShape, NTable, Packed, CMAX};

/// The longest context of the second file: plain counts at lengths 0 to 3.
pub const PLAIN_MAX: usize = 3;

/// K's counts on the uncut table `t` (its order is `C`): continuation counts at lengths 0 to `C - 1`, the table's own
/// counts at `C`.
pub fn k_counts(t: &NTable) -> Vec<Level> {
    let c = t.order();
    let mut v = continuation(t);
    v.push(t.levels[c].clone());
    v
}

/// KN's order of whole contexts on `t` at lengths 1 to `c`: `(n(s), CMAX - l, l, index)`, sorted.
pub fn context_order(t: &NTable, c: usize) -> Vec<(u64, u8, u32, u32)> {
    let mut order: Vec<(u64, u8, u32, u32)> = Vec::new();
    for l in 1..=c {
        let longest_first = (CMAX - l) as u8;
        for (i, &n) in t.levels[l].total.iter().enumerate() {
            order.push((n, longest_first, l as u32, i as u32));
        }
    }
    order.sort_unstable();
    order
}

/// `rank[l][i]`: the place of context `i` of length `l` in the order (`u32::MAX` at length 0).
pub fn ranks(t: &NTable, c: usize, order: &[(u64, u8, u32, u32)]) -> Vec<Vec<u32>> {
    let mut r: Vec<Vec<u32>> = t.levels[..=c].iter().map(|lev| vec![u32::MAX; lev.ctx.len()]).collect();
    for (k, &(_, _, l, i)) in order.iter().enumerate() {
        r[l as usize][i as usize] = k as u32;
    }
    r
}

/// The mask of the first `m` contexts of the order: `removed[l][i]`.
pub fn removed_mask(t: &NTable, c: usize, rank: &[Vec<u32>], m: usize) -> Vec<Vec<bool>> {
    (0..=c).map(|l| (0..t.levels[l].ctx.len()).map(|i| rank[l][i] != u32::MAX && (rank[l][i] as usize) < m).collect()).collect()
}

/// The suffix key of a context of length `l` (its first, earliest byte dropped).
#[inline]
pub fn suffix(key: u64, l: usize) -> u64 {
    if l <= 1 {
        0
    } else {
        key & ((1u64 << (8 * (l - 1))) - 1)
    }
}

/// The pairs (a context `y s'` of length 2 to `c`, its suffix `s'`) where `y s'` comes after `s'` in the order: each
/// such pair is a prefix of the order that removes `s'` and keeps `y s'`, a break of the closure.
pub fn order_breaks(t: &NTable, c: usize, rank: &[Vec<u32>]) -> usize {
    let mut n = 0;
    for l in 2..=c {
        for (i, &key) in t.levels[l].ctx.iter().enumerate() {
            let j = t.levels[l - 1].find(suffix(key, l)).expect("a context's suffix is counted");
            if rank[l][i] > rank[l - 1][j] {
                n += 1;
            }
        }
    }
    n
}

/// The breaks of the closure in one removed set: a kept context whose suffix is removed.
pub fn mask_breaks(t: &NTable, c: usize, removed: &[Vec<bool>]) -> usize {
    let mut n = 0;
    for l in 2..=c {
        for (i, &key) in t.levels[l].ctx.iter().enumerate() {
            let j = t.levels[l - 1].find(suffix(key, l)).expect("a context's suffix is counted");
            if removed[l - 1][j] && !removed[l][i] {
                n += 1;
            }
        }
    }
    n
}

/// The row's revision of K's counts `kc` on the uncut table `t` with the contexts `removed`: lengths from `C` down,
/// each removed context's entries give `a(s, x) - 1` to the context one byte shorter; then the removed contexts leave.
/// Returns the first file's table (lengths 0 to `C`).
pub fn revise(t: &NTable, kc: &[Level], removed: &[Vec<bool>]) -> NTable {
    let c = t.order();
    let mut a: Vec<Level> = kc.to_vec();
    for l in (1..=c).rev() {
        let (lo, hi) = a.split_at_mut(l);
        let (cur, below) = (&hi[0], &mut lo[l - 1]);
        for (ti, &key) in t.levels[l].ctx.iter().enumerate() {
            if !removed[l][ti] {
                continue;
            }
            let Some(i) = cur.find(key) else { continue };
            let j = below.find(suffix(key, l)).expect("the shorter context holds the longer one's bytes");
            for k in cur.start[i] as usize..cur.start[i + 1] as usize {
                let x = cur.byte[k];
                let v = cur.count[k];
                let (ja, jb) = (below.start[j] as usize, below.start[j + 1] as usize);
                let q = ja + below.byte[ja..jb].binary_search(&x).expect("the shorter context holds the byte");
                below.count[q] += v - 1; // the return, the type already held taken off
                below.total[j] += (v - 1) as u64;
            }
        }
    }
    drop_removed(t, &a, removed)
}

/// The levels of `a` with the contexts `removed` (marked on `t`'s contexts) left out.
fn drop_removed(t: &NTable, a: &[Level], removed: &[Vec<bool>]) -> NTable {
    let levels = a
        .iter()
        .enumerate()
        .map(|(l, lev)| {
            let mut kept = Level::default();
            for i in 0..lev.ctx.len() {
                let ti = t.levels[l].find(lev.ctx[i]).expect("K's contexts are the table's");
                if removed[l][ti] {
                    continue;
                }
                let (x, y) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                kept.ctx.push(lev.ctx[i]);
                kept.start.push(kept.byte.len() as u32);
                kept.total.push(lev.total[i]);
                kept.byte.extend_from_slice(&lev.byte[x..y]);
                kept.count.extend_from_slice(&lev.count[x..y]);
            }
            kept.start.push(kept.byte.len() as u32);
            kept
        })
        .collect();
    NTable { levels }
}

/// What the scan found: `m`, the contexts removed; the first file's bytes; the second's; and the first file's table as
/// the scan's returns left it (applied in the order).
pub struct Found {
    pub m: usize,
    pub first_bytes: usize,
    pub plain_bytes: usize,
    pub scanned: NTable,
}

/// The tallies of one level that fix its part of the KNT1 layout.
#[derive(Clone, Copy, Default)]
struct Tally {
    nctx: usize,
    npairs: usize,
    count256: usize,
    count65536: usize,
    total256: usize,
    total65536: usize,
}

impl Tally {
    fn count(&mut self, v: u64, s: i64) {
        if v >= 256 {
            self.count256 = (self.count256 as i64 + s) as usize;
        }
        if v >= 65536 {
            self.count65536 = (self.count65536 as i64 + s) as usize;
        }
    }
    fn total(&mut self, v: u64, s: i64) {
        if v >= 256 {
            self.total256 = (self.total256 as i64 + s) as usize;
        }
        if v >= 65536 {
            self.total65536 = (self.total65536 as i64 + s) as usize;
        }
    }
    fn shape(&self) -> LevelShape {
        let rep = |a: usize, b: usize| if b > 0 { 65536 } else if a > 0 { 256 } else { 0 };
        LevelShape {
            nctx: self.nctx,
            npairs: self.npairs,
            max_total: rep(self.total256, self.total65536),
            max_count: rep(self.count256, self.count65536),
        }
    }
}

/// The shortest prefix of `order` whose removal, with the returns, brings the two files together within `budget`
/// (the module's head says how). `None` when no prefix does.
pub fn find_prefix(t: &NTable, kc: &[Level], order: &[(u64, u8, u32, u32)], budget: usize) -> Option<Found> {
    let c = t.order();
    let pc = c.min(PLAIN_MAX);
    let plain_bytes = ntable::packed_size(&t.upto(pc), pc);
    let mut a: Vec<Level> = kc.to_vec();
    let mut gone: Vec<Vec<bool>> = a.iter().map(|l| vec![false; l.ctx.len()]).collect();
    let mut tal: Vec<Tally> = a
        .iter()
        .map(|lev| {
            let mut s = Tally { nctx: lev.ctx.len(), npairs: lev.byte.len(), ..Tally::default() };
            for &v in &lev.count {
                s.count(v as u64, 1);
            }
            for &v in &lev.total {
                s.total(v, 1);
            }
            s
        })
        .collect();
    let size = |tal: &[Tally]| layout(&tal.iter().map(|s| s.shape()).collect::<Vec<_>>()).1;
    let mut m = 0usize;
    loop {
        let first = size(&tal);
        if first + plain_bytes <= budget {
            // the contexts the scan removed (marked on K's levels) leave
            let mut scanned = NTable { levels: Vec::with_capacity(c + 1) };
            for l in 0..=c {
                let mut kept = Level::default();
                let lev = &a[l];
                for i in 0..lev.ctx.len() {
                    if gone[l][i] {
                        continue;
                    }
                    let (x, y) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[x..y]);
                    kept.count.extend_from_slice(&lev.count[x..y]);
                }
                kept.start.push(kept.byte.len() as u32);
                scanned.levels.push(kept);
            }
            return Some(Found { m, first_bytes: first, plain_bytes, scanned });
        }
        if m == order.len() {
            return None;
        }
        let (_, _, l, ti) = order[m];
        let (l, key) = (l as usize, t.levels[l as usize].ctx[ti as usize]);
        m += 1;
        let (lo, hi) = a.split_at_mut(l);
        let (cur, below) = (&hi[0], &mut lo[l - 1]);
        let Some(i) = cur.find(key) else { continue };
        gone[l][i] = true;
        let (ca, cb) = (cur.start[i] as usize, cur.start[i + 1] as usize);
        tal[l].nctx -= 1;
        tal[l].npairs -= cb - ca;
        tal[l].total(cur.total[i], -1);
        let j = below.find(suffix(key, l)).expect("the shorter context holds the longer one's bytes");
        assert!(!gone[l - 1][j], "the order removed a context before a longer one that ends in it");
        let old_total = below.total[j];
        for k in ca..cb {
            let (x, v) = (cur.byte[k], cur.count[k]);
            tal[l].count(v as u64, -1);
            let (ja, jb) = (below.start[j] as usize, below.start[j + 1] as usize);
            let q = ja + below.byte[ja..jb].binary_search(&x).expect("the shorter context holds the byte");
            tal[l - 1].count(below.count[q] as u64, -1);
            below.count[q] += v - 1;
            tal[l - 1].count(below.count[q] as u64, 1);
            below.total[j] += (v - 1) as u64;
        }
        tal[l - 1].total(old_total, -1);
        tal[l - 1].total(below.total[j], 1);
    }
}

/// A cut table and its reading.
pub struct Kq {
    pub c: usize,
    /// The first file: the counts K reads after the revision, lengths 0 to `c`.
    pub first: NTable,
    /// The second file: the uncut table's plain counts at lengths 0 to `min(c, 3)`.
    pub plain: NTable,
    pub disc: Vec<Disc>,
    pub disc_plain: Vec<Disc>,
}

/// The cut of the uncut table `t` with the contexts `removed`: the revision ([`revise`]), the discounts of each length
/// set again from the first file's own counts of counts, and the second file of plain counts at lengths 0 to 3.
pub fn cut_with(t: &NTable, kc: &[Level], removed: &[Vec<bool>]) -> Kq {
    let first = revise(t, kc, removed);
    let disc = first.levels.iter().map(Disc::of).collect();
    let pc = t.order().min(PLAIN_MAX);
    let plain = t.upto(pc);
    let disc_plain = plain.levels.iter().map(Disc::of).collect();
    Kq { c: t.order(), first, plain, disc, disc_plain }
}

/// The ablation of the cut's two parts on one removed set (`kq ablate`): `returns` false leaves K's counts of the kept
/// contexts as they are on the uncut table (the removed contexts leave and give nothing back); `again` false takes the
/// first file's discounts from K's counts on the uncut table ([`k_counts`]) in place of the first file's own. The
/// second file and the place rule are the cut's. With both true it is [`cut_with`].
pub fn cut_ablated(t: &NTable, kc: &[Level], removed: &[Vec<bool>], returns: bool, again: bool) -> Kq {
    let first = if returns { revise(t, kc, removed) } else { drop_removed(t, kc, removed) };
    let disc = if again { first.levels.iter().map(Disc::of).collect() } else { kc.iter().map(Disc::of).collect() };
    let pc = t.order().min(PLAIN_MAX);
    let plain = t.upto(pc);
    let disc_plain = plain.levels.iter().map(Disc::of).collect();
    Kq { c: t.order(), first, plain, disc, disc_plain }
}

impl Kq {
    pub fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        dist_with(&self.first, &self.disc, &self.plain, &self.disc_plain, self.c, hist, out)
    }
    pub fn prob(&self, hist: &[u8], x: u8) -> f64 {
        prob_with(&self.first, &self.disc, &self.plain, &self.disc_plain, self.c, hist, x)
    }
    pub fn window_bits(&self, text: &[u8], start: usize) -> Vec<f64> {
        let mut d = [0f64; 256];
        (0..crate::train::T)
            .map(|t| {
                self.dist(&text[start..=start + t], &mut d);
                -d[text[start + t + 1] as usize].log2()
            })
            .collect()
    }
    pub fn entries(&self) -> usize {
        self.first.entries(self.c)
    }
}

/// A source of counts: an in-memory table or a packed file read in place.
pub trait Src {
    fn find(&self, l: usize, key: u64) -> Option<usize>;
    /// Context `i`'s entries `a .. b` and its sum.
    fn span(&self, l: usize, i: usize) -> (usize, usize, u64);
    fn byte(&self, l: usize, k: usize) -> u8;
    fn count(&self, l: usize, k: usize) -> u32;
}

impl Src for NTable {
    #[inline]
    fn find(&self, l: usize, key: u64) -> Option<usize> {
        self.levels[l].find(key)
    }
    #[inline]
    fn span(&self, l: usize, i: usize) -> (usize, usize, u64) {
        let lev = &self.levels[l];
        (lev.start[i] as usize, lev.start[i + 1] as usize, lev.total[i])
    }
    #[inline]
    fn byte(&self, l: usize, k: usize) -> u8 {
        self.levels[l].byte[k]
    }
    #[inline]
    fn count(&self, l: usize, k: usize) -> u32 {
        self.levels[l].count[k]
    }
}

#[inline]
fn rd(buf: &[u8], at: usize, w: usize) -> u64 {
    match w {
        1 => buf[at] as u64,
        2 => u16::from_le_bytes([buf[at], buf[at + 1]]) as u64,
        4 => u32::from_le_bytes(buf[at..at + 4].try_into().unwrap()) as u64,
        _ => u64::from_le_bytes(buf[at..at + 8].try_into().unwrap()),
    }
}

/// A KNT1 file read in place (the directory is the only thing taken out of it; [`crate::ntable::LAYOUT`]).
pub struct InPlace(pub Packed);

impl Src for InPlace {
    #[inline]
    fn find(&self, l: usize, key: u64) -> Option<usize> {
        let p = &self.0;
        let e = &p.dir[l];
        let (n, kw, keys) = (e[0], e[2], e[5]);
        let (mut lo, mut hi) = (0usize, n);
        while lo < hi {
            let mid = (lo + hi) / 2;
            let k = rd(&p.buf, keys + mid * kw, kw);
            if k < key {
                lo = mid + 1;
            } else if k > key {
                hi = mid;
            } else {
                return Some(mid);
            }
        }
        None
    }
    #[inline]
    fn span(&self, l: usize, i: usize) -> (usize, usize, u64) {
        let p = &self.0;
        let e = &p.dir[l];
        let a = rd(&p.buf, e[6] + 4 * i, 4) as usize;
        let b = rd(&p.buf, e[6] + 4 * i + 4, 4) as usize;
        (a, b, rd(&p.buf, e[7] + i * e[3], e[3]))
    }
    #[inline]
    fn byte(&self, l: usize, k: usize) -> u8 {
        self.0.buf[self.0.dir[l][8] + k]
    }
    #[inline]
    fn count(&self, l: usize, k: usize) -> u32 {
        let e = &self.0.dir[l];
        rd(&self.0.buf, e[9] + k * e[4], e[4]) as u32
    }
}

impl InPlace {
    pub fn order(&self) -> usize {
        self.0.dir.len() - 1
    }
    /// The discounts of each length from the file's own counts of counts, by [`Disc::of`]'s rule: the modified form,
    /// kept when out of range, and the plain form at a length where the kept discounts leave some context of the file
    /// with `gamma(s) <= 0`.
    pub fn discounts(&self) -> Vec<Disc> {
        (0..=self.order())
            .map(|l| {
                let mut n = [0u64; 4];
                for k in 0..self.0.dir[l][1] {
                    let v = self.count(l, k);
                    if (1..=4).contains(&v) {
                        n[v as usize - 1] += 1;
                    }
                }
                let d = Disc::from_counts(n);
                if d.form == DiscForm::OutOfRange && !(0..self.0.dir[l][0]).all(|i| self.gamma(&d, l, i) > 0.0) {
                    let y = n[0] as f64 / (n[0] as f64 + 2.0 * n[1] as f64);
                    return Disc { d: [y; 3], n, form: DiscForm::OutOfRangePlain };
                }
                d
            })
            .collect()
    }

    /// `gamma(s)` of context `i` of length `l` in the file under the discounts `d`, in the order [`Disc::gamma`] forms it.
    fn gamma(&self, d: &Disc, l: usize, i: usize) -> f64 {
        let (a, b, _) = self.span(l, i);
        let mut ni = [0u64; 3];
        for k in a..b {
            ni[(self.count(l, k).min(3) - 1) as usize] += 1;
        }
        d.d[0] * ni[0] as f64 + d.d[1] * ni[1] as f64 + d.d[2] * ni[2] as f64
    }
}

/// The two files of a cut read in place, the discounts formed from the files alone.
pub struct KqFiles {
    pub c: usize,
    pub first: InPlace,
    pub plain: InPlace,
    pub disc: Vec<Disc>,
    pub disc_plain: Vec<Disc>,
}

impl KqFiles {
    pub fn open(first: Vec<u8>, plain: Vec<u8>) -> Result<KqFiles, String> {
        let first = InPlace(Packed::open(first)?);
        let plain = InPlace(Packed::open(plain)?);
        let disc = first.discounts();
        let disc_plain = plain.discounts();
        Ok(KqFiles { c: first.order(), first, plain, disc, disc_plain })
    }
    pub fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        dist_with(&self.first, &self.disc, &self.plain, &self.disc_plain, self.c, hist, out)
    }
    pub fn prob(&self, hist: &[u8], x: u8) -> f64 {
        prob_with(&self.first, &self.disc, &self.plain, &self.disc_plain, self.c, hist, x)
    }
    pub fn window_bits(&self, text: &[u8], start: usize) -> Vec<f64> {
        let mut d = [0f64; 256];
        (0..crate::train::T)
            .map(|t| {
                self.dist(&text[start..start + t + 1], &mut d);
                -d[text[start + t + 1] as usize].log2()
            })
            .collect()
    }
}

/// The top length at a place with `h` bytes known and whether it is read on the plain counts (the row's place rule).
#[inline]
pub fn place_rule(c: usize, h: usize) -> (usize, bool) {
    if h >= c {
        (c, false)
    } else {
        (h, h <= PLAIN_MAX)
    }
}

/// K's distribution after `hist` on the cut's two sources.
pub fn dist_with<F: Src, P: Src>(
    first: &F,
    disc: &[Disc],
    plain: &P,
    disc_plain: &[Disc],
    c: usize,
    hist: &[u8],
    out: &mut [f64; 256],
) {
    let (top, on_plain) = place_rule(c, hist.len());
    out.fill(1.0 / 256.0);
    let mut ax = [0f64; 256];
    for l in 0..=top {
        let key = ctx_key(&hist[hist.len() - l..]);
        if l == top && on_plain {
            length_dist(plain, l, key, &disc_plain[l], out, &mut ax);
        } else {
            length_dist(first, l, key, &disc[l], out, &mut ax);
        }
    }
}

/// One length of K, the operations of nescape's `kneser_ney` in their order.
#[inline]
fn length_dist<S: Src>(s: &S, l: usize, key: u64, disc: &Disc, out: &mut [f64; 256], ax: &mut [f64; 256]) {
    let Some(i) = s.find(l, key) else { return };
    let (a, b, n) = s.span(l, i);
    if n == 0 {
        return;
    }
    let mut ni = [0u64; 3];
    ax.fill(0.0);
    for k in a..b {
        let cnt = s.count(l, k);
        ni[(cnt.min(3) - 1) as usize] += 1;
        ax[s.byte(l, k) as usize] = (cnt as f64 - disc.of_count(cnt)).max(0.0);
    }
    let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;
    let nf = n as f64;
    for x in 0..256 {
        out[x] = (ax[x] + gamma * out[x]) / nf;
    }
}

/// K's probability of one byte after `hist`: the entry `x` of [`dist_with`], formed alone.
pub fn prob_with<F: Src, P: Src>(first: &F, disc: &[Disc], plain: &P, disc_plain: &[Disc], c: usize, hist: &[u8], x: u8) -> f64 {
    let (top, on_plain) = place_rule(c, hist.len());
    let mut p = 1.0 / 256.0;
    for l in 0..=top {
        let key = ctx_key(&hist[hist.len() - l..]);
        p = if l == top && on_plain {
            length_prob(plain, l, key, &disc_plain[l], x, p)
        } else {
            length_prob(first, l, key, &disc[l], x, p)
        };
    }
    p
}

#[inline]
fn length_prob<S: Src>(s: &S, l: usize, key: u64, disc: &Disc, x: u8, p: f64) -> f64 {
    let Some(i) = s.find(l, key) else { return p };
    let (a, b, n) = s.span(l, i);
    if n == 0 {
        return p;
    }
    let mut ni = [0u64; 3];
    let mut axx = 0.0f64;
    for k in a..b {
        let cnt = s.count(l, k);
        ni[(cnt.min(3) - 1) as usize] += 1;
        if s.byte(l, k) == x {
            axx = (cnt as f64 - disc.of_count(cnt)).max(0.0);
        }
    }
    let g = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;
    (axx + g * p) / n as f64
}

/// A built cut: the reading, the contexts removed and where, the two files' bytes.
pub struct Built {
    pub kq: Kq,
    pub m: usize,
    pub removed_at: Vec<usize>,
    pub first_bytes: usize,
    pub plain_bytes: usize,
}

/// The cut of the uncut table `t` (order `C`) within `budget` bytes, the two files together. Errors: the order breaks
/// the closure (a row problem), no prefix fits, or the scan and the row's revision disagree.
pub fn build(t: &NTable, budget: usize) -> Result<Built, String> {
    build_with_order(t, budget, &context_order(t, t.order()))
}

/// [`build`] with the order of removals given: every context of lengths 1 to `C` of `t` once, as
/// `(n(s), CMAX - l, l, index)` (only `l` and the index are read). KQ's path gives KN's [`context_order`]; KR's
/// (`crate::ncost`) gives the order by cost. The same checks, the same scan and the same files.
pub fn build_with_order(t: &NTable, budget: usize, order: &[(u64, u8, u32, u32)]) -> Result<Built, String> {
    let c = t.order();
    let kc = k_counts(t);
    let all: usize = t.levels[1..=c].iter().map(|l| l.ctx.len()).sum();
    if order.len() != all {
        return Err(format!("the order holds {} contexts, the table {all}", order.len()));
    }
    let rank = ranks(t, c, order);
    let breaks = order_breaks(t, c, &rank);
    if breaks > 0 {
        return Err(format!("the order breaks the closure at {breaks} pairs: a row problem; STOP"));
    }
    let f = find_prefix(t, &kc, order, budget).ok_or("no prefix of the order fits the budget")?;
    let mask = removed_mask(t, c, &rank, f.m);
    if mask_breaks(t, c, &mask) > 0 {
        return Err("the removed set breaks the closure: a row problem; STOP".into());
    }
    let kq = cut_with(t, &kc, &mask);
    if kq.first != f.scanned {
        return Err("the scan's counts differ from the row's revision".into());
    }
    let size = ntable::packed_size(&kq.first, c);
    if size != f.first_bytes {
        return Err(format!("the first file packs to {size} bytes, the scan formed {}", f.first_bytes));
    }
    let removed_at = mask.iter().map(|v| v.iter().filter(|&&r| r).count()).collect();
    Ok(Built { kq, m: f.m, removed_at, first_bytes: f.first_bytes, plain_bytes: f.plain_bytes })
}

/// The cut by whole contexts of lane/kn at 52676540 (`ntable::cut_contexts`, which this lane's tree does not hold),
/// copied unchanged but for the paths: contexts of length 1 to `c` are removed smallest `n(s)` first, then longest
/// first, then by place, the shortest prefix of that order that brings the packed file to `budget` bytes or under. A
/// context kept keeps every count it had. KN's reading on this cut is KQ's bar.
pub fn cut_contexts(t: &NTable, c: usize, budget: usize) -> (NTable, usize) {
    let mut order: Vec<(u64, u8, u32, u32)> = Vec::new();
    for l in 1..=c {
        for (i, &n) in t.levels[l].total.iter().enumerate() {
            order.push((n, (CMAX - l) as u8, l as u32, i as u32));
        }
    }
    order.sort_unstable();
    let mut gone_at: Vec<Vec<u32>> = t.levels[..=c].iter().map(|lev| vec![u32::MAX; lev.ctx.len()]).collect();
    for (r, &(_, _, l, i)) in order.iter().enumerate() {
        gone_at[l as usize][i as usize] = r as u32;
    }
    let keeps = |l: usize, i: usize, m: usize| gone_at[l][i] == u32::MAX || gone_at[l][i] as usize >= m;
    let shapes_at = |m: usize| -> Vec<LevelShape> {
        (0..=c)
            .map(|l| {
                let lev = &t.levels[l];
                let mut s = LevelShape::default();
                for i in 0..lev.ctx.len() {
                    if keeps(l, i, m) {
                        let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                        s.nctx += 1;
                        s.npairs += b - a;
                        s.max_total = s.max_total.max(lev.total[i]);
                        s.max_count = s.max_count.max(lev.count[a..b].iter().copied().max().unwrap_or(0) as u64);
                    }
                }
                s
            })
            .collect()
    };
    let (mut lo, mut hi) = (0usize, order.len());
    while lo < hi {
        let mid = (lo + hi) / 2;
        if layout(&shapes_at(mid)).1 <= budget {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let m = lo;
    let levels = (0..=c)
        .map(|l| {
            let lev = &t.levels[l];
            let mut kept = Level::default();
            for i in 0..lev.ctx.len() {
                if keeps(l, i, m) {
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[a..b]);
                    kept.count.extend_from_slice(&lev.count[a..b]);
                }
            }
            kept.start.push(kept.byte.len() as u32);
            kept
        })
        .collect();
    (NTable { levels }, m)
}

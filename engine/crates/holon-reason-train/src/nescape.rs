//! R38, KE: the same counts read three more ways (REASON.md part 6.3, row "KE the escape: how the counts are read").
//!
//! A table of [`crate::ntable`] holds, for every context `s` of 0 to 8 bytes, `n(s, x)`, `n(s)` and `u(s)`. This
//! module reads those counts four ways, each a distribution over the 256 bytes:
//!
//! - **(W)** KN's own interpolation, `p_c(x | s) = (n(s, x) + u(s) p_{c-1}(x | s')) / (n(s) + u(s))`, `p_{-1} =
//!   1/256`, a context never counted passing `p_{c-1}` on unchanged: Witten and Bell's escape (1991) on Cleary and
//!   Witten's PPM (1984), blended over every length. Formed here byte by byte with the same three operations in the
//!   same order as `ntable`'s `prob`, so its bits are KN's bit for bit.
//! - **(C)** exclusion, Moffat's PPMC (1990). From the longest context counted down to the empty one: at a context
//!   `s`, with `E` the bytes already given a share at longer contexts, `n'` the sum of `n(s, x)` over the bytes seen
//!   after `s` not in `E` and `u'` their count, a byte seen and not in `E` takes `esc · n(s, x) / (n' + u')` and the
//!   escape `u' / (n' + u')` multiplies `esc` (it starts at 1). A context never counted, or one whose seen bytes are
//!   all in `E` (`u' = 0`, so the formula has nothing to divide), is passed with no escape paid. Below the empty
//!   context the `256 - |E|` bytes not taken out share `esc` equally.
//! - **(D)** exclusion with Howard's escape, PPMD (1993): the same walk with `(2 n(s, x) - 1) / (2 n')` for a byte
//!   seen and `u' / (2 n')` for the escape. They sum to one: `sum (2 n - 1) / (2 n') + u' / (2 n') = (2 n' - u' + u')
//!   / (2 n') = 1`.
//! - **(K)** Kneser and Ney's reading (1995) in the interpolated modified form of Chen and Goodman (1999, "An
//!   empirical study of smoothing techniques for language modeling", section 3, equation of interpolated modified
//!   Kneser-Ney): at a length `l` with counts `a(s, x)` and their sum `a(s)`,
//!   `p_l(x | s) = (max(a(s, x) - D(a(s, x)), 0) + gamma(s) p_{l-1}(x | s')) / a(s)`,
//!   `gamma(s) = D1 N1(s) + D2 N2(s) + D3+ N3+(s)`, `N_i(s)` the count of bytes with `a(s, x) = i` (`N3+` with 3 or
//!   more). At the longest length read, `a` is the table's own `n`; at every shorter length `a(s', x)` is the
//!   continuation count, the number of different bytes `y` with `n(y s', x) > 0` (at the empty context, the number of
//!   different `y` followed by `x`). The discounts at each length come from that length's counts of counts `n1..n4`
//!   of the counts it reads: `Y = n1 / (n1 + 2 n2)`, `D1 = 1 - 2 Y n2 / n1`, `D2 = 2 - 3 Y n3 / n2`, `D3+ = 3 - 4 Y
//!   n4 / n3`. Where `n1`, `n2` or `n3` is zero the plain form `D = n1 / (n1 + 2 n2)` serves at that length for every
//!   count (Kneser and Ney's own estimate, Ney, Essen and Kneser 1994), and where `n1` or `n2` is zero, `D = 1/2`.
//!   Where a modified discount falls outside `(0, i]` for its count `i` (counts of counts unlike text: a share below
//!   zero or an escape of zero), the plain form serves at that length, as KenLM refuses such discounts; the row does
//!   not name this case. [`Disc::form`] says which form served. A context with `a(s) = 0` passes `p_{l-1}` on unchanged. `p_{-1} = 1/256`.
//!
//! The place rule: at a place with `h` bytes of context and a table read at `c`, every reading is that of the table
//! whose longest context is `min(c, h)` bytes. For (K) that length is read on the table's own counts and every length
//! under it on continuation counts; continuation counts depend only on the shorter context and the byte, so one set
//! ([`Escape::cont`], lengths 0 to `order - 1`) serves every longest length.
//!
//! What a reading adds. (W), (C), (D) read only `n(s, x)`, `n(s)`, `u(s)`: no entry is added. (C) and (D) add to a
//! byte's cost the exclusions: at each context visited, the scan of its `u(s)` bytes against the set taken out to
//! form `n'` and `u'`, and the walk stops at the first context where the byte is seen. (K) adds the continuation
//! counts, a second table of lengths 0 to `order - 1` built from the table's own levels ([`continuation`]), and twelve
//! numbers of discounts; to a byte's cost it adds, at each length, one lookup in the continuation table instead of the
//! table and the scan of the context's counts for `N1`, `N2`, `N3+`.
//!
//! Arithmetic is f64; every sum over bytes runs in increasing byte order, every walk over lengths in the order stated.

use crate::ntable::{ctx_key, Level, NTable};

/// The four readings.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Reading {
    W,
    C,
    D,
    K,
}

impl Reading {
    pub const ALL: [Reading; 4] = [Reading::W, Reading::C, Reading::D, Reading::K];
    pub fn tag(self) -> &'static str {
        match self {
            Reading::W => "W",
            Reading::C => "C",
            Reading::D => "D",
            Reading::K => "K",
        }
    }
    pub fn name(self) -> &'static str {
        match self {
            Reading::W => "KN's interpolation (Witten and Bell's escape)",
            Reading::C => "exclusion, PPMC (Moffat 1990)",
            Reading::D => "exclusion, PPMD (Howard 1993)",
            Reading::K => "interpolated modified Kneser-Ney (Chen and Goodman 1999)",
        }
    }
}

/// Which form of discount serves at a length.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DiscForm {
    /// Three discounts from `n1..n4`.
    Modified,
    /// One discount `n1 / (n1 + 2 n2)`: `n3` (or `n2`, `n1`) was zero where the modified form divides by it.
    Plain,
    /// `D = 1/2`: `n1` or `n2` was zero.
    Half,
    /// One discount `n1 / (n1 + 2 n2)`: a modified discount fell outside `(0, i]` for its count `i`.
    OutOfRange,
}

/// The discounts at one length: `d[0]`, `d[1]`, `d[2]` for counts 1, 2, 3 or more; `n` the counts of counts 1 to 4.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Disc {
    pub d: [f64; 3],
    pub n: [u64; 4],
    pub form: DiscForm,
}

impl Disc {
    /// The discounts from the counts of counts of `lev`'s counts.
    pub fn of(lev: &Level) -> Disc {
        let mut n = [0u64; 4];
        for &k in &lev.count {
            if (1..=4).contains(&k) {
                n[k as usize - 1] += 1;
            }
        }
        Disc::from_counts(n)
    }
    pub fn from_counts(n: [u64; 4]) -> Disc {
        let [n1, n2, n3, n4] = n.map(|v| v as f64);
        if n[0] == 0 || n[1] == 0 {
            return Disc { d: [0.5; 3], n, form: DiscForm::Half };
        }
        let y = n1 / (n1 + 2.0 * n2);
        if n[2] == 0 {
            return Disc { d: [y; 3], n, form: DiscForm::Plain };
        }
        let d1 = 1.0 - 2.0 * y * n2 / n1;
        let d2 = 2.0 - 3.0 * y * n3 / n2;
        let d3 = 3.0 - 4.0 * y * n4 / n3;
        // A discount outside (0, i] for a count of i would give a byte a negative share or the escape none; the
        // published form assumes counts of counts that keep each in range, and where they do not the plain form serves.
        if !(d1 > 0.0 && d1 <= 1.0 && d2 > 0.0 && d2 <= 2.0 && d3 > 0.0 && d3 <= 3.0) {
            return Disc { d: [y; 3], n, form: DiscForm::OutOfRange };
        }
        Disc { d: [d1, d2, d3], n, form: DiscForm::Modified }
    }
    #[inline]
    pub fn of_count(&self, k: u32) -> f64 {
        match k {
            0 => 0.0,
            1 => self.d[0],
            2 => self.d[1],
            _ => self.d[2],
        }
    }
}

/// The continuation counts of `t` at lengths 0 to `t.order() - 1`: at length `l`, context `s'` and byte `x`, the
/// number of different bytes `y` with `n(y s', x) > 0` at length `l + 1`. Built from level `l + 1` alone: each of its
/// entries `(y s', x)` is one `y` for `(s', x)`, so the count of entries that share `(s', x)` is the count.
pub fn continuation(t: &NTable) -> Vec<Level> {
    let mut out = Vec::with_capacity(t.order());
    for l in 0..t.order() {
        let up = &t.levels[l + 1];
        let mask: u64 = if l == 0 { 0 } else { (1u64 << (8 * l)) - 1 };
        let mut keys: Vec<u128> = Vec::with_capacity(up.byte.len());
        for i in 0..up.ctx.len() {
            let s = up.ctx[i] & mask;
            for k in up.start[i] as usize..up.start[i + 1] as usize {
                keys.push(((s as u128) << 8) | up.byte[k] as u128);
            }
        }
        keys.sort_unstable();
        let mut lev = Level::default();
        let mut i = 0;
        while i < keys.len() {
            let k = keys[i];
            let mut e = i + 1;
            while e < keys.len() && keys[e] == k {
                e += 1;
            }
            let ctx = (k >> 8) as u64;
            if lev.ctx.last() != Some(&ctx) {
                lev.ctx.push(ctx);
                lev.start.push(lev.byte.len() as u32);
                lev.total.push(0);
            }
            lev.byte.push(k as u8);
            lev.count.push((e - i) as u32);
            *lev.total.last_mut().unwrap() += (e - i) as u64;
            i = e;
        }
        lev.start.push(lev.byte.len() as u32);
        out.push(lev);
    }
    out
}

/// A table with what its readings need: the continuation counts and the discounts of (K).
pub struct Escape<'a> {
    pub table: &'a NTable,
    /// Continuation counts at lengths 0 to `order - 1`.
    pub cont: Vec<Level>,
    /// (K)'s discounts on the table's own counts at each length 0 to `order` (used where that length is the longest).
    pub disc_raw: Vec<Disc>,
    /// (K)'s discounts on the continuation counts at each length 0 to `order - 1`.
    pub disc_cont: Vec<Disc>,
}

impl<'a> Escape<'a> {
    pub fn new(table: &'a NTable) -> Escape<'a> {
        let cont = continuation(table);
        let disc_raw = table.levels.iter().map(Disc::of).collect();
        let disc_cont = cont.iter().map(Disc::of).collect();
        Escape { table, cont, disc_raw, disc_cont }
    }

    pub fn order(&self) -> usize {
        self.table.order()
    }

    /// The continuation table's entries.
    pub fn cont_entries(&self) -> usize {
        self.cont.iter().map(|l| l.entries()).sum()
    }

    /// The continuation counts as a table of their own (for the packed layout's size), lengths 0 to `c - 1`.
    pub fn cont_table(&self, c: usize) -> NTable {
        NTable { levels: self.cont[..c].to_vec() }
    }

    /// The distribution of reading `r` over the 256 bytes after `hist`, the table read at `c`.
    pub fn dist(&self, r: Reading, hist: &[u8], c: usize, out: &mut [f64; 256]) {
        let c = c.min(self.order()).min(hist.len());
        match r {
            Reading::W => self.interp(hist, c, out),
            Reading::C => self.exclusion(hist, c, false, out),
            Reading::D => self.exclusion(hist, c, true, out),
            Reading::K => self.kneser_ney(hist, c, out),
        }
    }

    /// The probability of byte `x` after `hist` under reading `r`: the entry `x` of [`Escape::dist`].
    pub fn prob(&self, r: Reading, hist: &[u8], x: u8, c: usize) -> f64 {
        let mut d = [0f64; 256];
        self.dist(r, hist, c, &mut d);
        d[x as usize]
    }

    /// (W): `p = (n(s, x) + u(s) p) / (n(s) + u(s))` at lengths 0 to `c`, byte by byte.
    fn interp(&self, hist: &[u8], c: usize, out: &mut [f64; 256]) {
        out.fill(1.0 / 256.0);
        let mut nx = [0u64; 256];
        for l in 0..=c {
            let lev = &self.table.levels[l];
            if let Some(i) = lev.find(ctx_key(&hist[hist.len() - l..])) {
                let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                nx.fill(0);
                for k in a..b {
                    nx[lev.byte[k] as usize] = lev.count[k] as u64;
                }
                let (n, u) = (lev.total[i], (b - a) as u64);
                for x in 0..256 {
                    out[x] = (nx[x] as f64 + u as f64 * out[x]) / (n as f64 + u as f64);
                }
            }
        }
    }

    /// (C) and (D): exclusion from length `c` down to 0, then the bytes not taken out share the rest.
    fn exclusion(&self, hist: &[u8], c: usize, howard: bool, out: &mut [f64; 256]) {
        out.fill(0.0);
        let mut taken = [false; 256];
        let mut ntaken = 0usize;
        let mut esc = 1.0f64;
        for l in (0..=c).rev() {
            let lev = &self.table.levels[l];
            let Some(i) = lev.find(ctx_key(&hist[hist.len() - l..])) else { continue };
            let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
            let (mut n1, mut u1) = (0u64, 0u64);
            for k in a..b {
                if !taken[lev.byte[k] as usize] {
                    n1 += lev.count[k] as u64;
                    u1 += 1;
                }
            }
            if u1 == 0 {
                continue;
            }
            let (den, escn) = if howard { (2.0 * n1 as f64, u1 as f64) } else { ((n1 + u1) as f64, u1 as f64) };
            for k in a..b {
                let x = lev.byte[k] as usize;
                if !taken[x] {
                    let num = if howard { 2.0 * lev.count[k] as f64 - 1.0 } else { lev.count[k] as f64 };
                    out[x] = esc * num / den;
                    taken[x] = true;
                    ntaken += 1;
                }
            }
            esc *= escn / den;
        }
        // 256 bytes taken out leaves no byte to share the rest: it cannot happen on a table that has not seen all
        // 256 bytes after the empty context, and the test that sums every distribution would turn red.
        if ntaken < 256 {
            let share = esc / (256 - ntaken) as f64;
            for x in 0..256 {
                if !taken[x] {
                    out[x] = share;
                }
            }
        }
    }

    /// (K): lengths 0 to `c - 1` on continuation counts, length `c` on the table's own.
    fn kneser_ney(&self, hist: &[u8], c: usize, out: &mut [f64; 256]) {
        out.fill(1.0 / 256.0);
        let mut ax = [0f64; 256];
        for l in 0..=c {
            let (lev, disc) =
                if l == c { (&self.table.levels[l], &self.disc_raw[l]) } else { (&self.cont[l], &self.disc_cont[l]) };
            let Some(i) = lev.find(ctx_key(&hist[hist.len() - l..])) else { continue };
            let n = lev.total[i];
            if n == 0 {
                continue;
            }
            let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
            let mut ni = [0u64; 3];
            ax.fill(0.0);
            for k in a..b {
                let cnt = lev.count[k];
                ni[(cnt.min(3) - 1) as usize] += 1;
                ax[lev.byte[k] as usize] = (cnt as f64 - disc.of_count(cnt)).max(0.0);
            }
            let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;
            let nf = n as f64;
            for x in 0..256 {
                out[x] = (ax[x] + gamma * out[x]) / nf;
            }
        }
    }

    /// The bits of the 128 predictions of the scoring window at `start` of `text`, KN's protocol: at place `t` the
    /// history is `text[start ..= start + t]`, cut at the window's first byte.
    pub fn window_bits(&self, r: Reading, text: &[u8], start: usize, c: usize) -> Vec<f64> {
        let mut d = [0f64; 256];
        (0..crate::train::T)
            .map(|t| {
                let hist = &text[start..start + t + 1];
                self.dist(r, hist, c, &mut d);
                -d[text[start + t + 1] as usize].log2()
            })
            .collect()
    }
}

//! R38, KE: the same counts read three more ways (REASON.md part 6.3, row "KE the escape: how the counts are read").
//!
//! A table of [`crate::ntable`] holds, for every context `s` of 0 to 8 bytes, `n(s, x)`, `n(s)` and `u(s)`. This
//! module reads those counts four ways, each a distribution over the 256 bytes:
//!
//! - **(W)** KN's own interpolation, `p_c(x | s) = (n(s, x) + u(s) p_{c-1}(x | s')) / (n(s) + u(s))`, `p_{-1} =
//!   1/256`, a context never counted passing `p_{c-1}` on unchanged: Witten and Bell's escape (1991) on Cleary and
//!   Witten's PPM (1984), blended over every length. Formed here byte by byte with the same three operations in the
//!   same order as `ntable`'s `prob`, so its bits are KN's bit for bit.
//! - **(C)** exclusion (Cleary and Witten 1984) with method C of Moffat (1990), PPMC. From the longest context counted
//!   down to the empty one: at a context `s`, with `E` the bytes already given a share at longer contexts, `n'` the sum
//!   of `n(s, x)` over the bytes seen after `s` not in `E` and `u'` their count, a byte seen and not in `E` takes
//!   `esc · n(s, x) / (n' + u')` and the escape `u' / (n' + u')` multiplies `esc` (it starts at 1). A context never
//!   counted, or one whose seen bytes are all in `E` (`u' = 0`, so the formula has nothing to divide), is passed with no
//!   escape paid: no byte is left to code there. Below the empty context the `256 - |E|` bytes not taken out share
//!   `esc` equally.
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
//!   n4 / n3`. Where `n1`, `n2` or `n3` is zero the modified form divides by zero; there the plain form `D = n1 / (n1 +
//!   2 n2)` serves at that length for every count (Kneser and Ney's own estimate, Ney, Essen and Kneser 1994), and
//!   where `n1` or `n2` is zero, `D = 1/2`: a rule of this module, named in [`Disc::form`]. A modified discount outside
//!   `(0, i]` for its count `i` is kept as the formula gives it ([`DiscForm::OutOfRange`] names the length): the row and
//!   the paper set no range, and no discount exceeds its count (each formula takes a term of no sign below zero from
//!   `i`), so the reading still sums to one, `sum (a - D) + D1 N1 + D2 N2 + D3+ N3+ = a(s)`, with
//!   every value positive while `gamma(s) > 0`. KenLM's estimator stops on such a discount (its `--discount_fallback`
//!   puts 0.5, 1, 1.5 in its place). Where the kept discounts would leave some context of the length with `gamma(s) <= 0`, the plain form serves at
//!   that length ([`DiscForm::OutOfRangePlain`]), a rule of this module. A context with `a(s) = 0` passes `p_{l-1}` on unchanged. `p_{-1} = 1/256`.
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
//! table and the scan of the context's counts for `N1`, `N2`, `N3+`. At a place with at least `c` bytes of history (K)
//! reads the table's own counts at length `c` alone and the continuation counts at every shorter length; the table's
//! own lengths 0 to `c - 1` are read only at a window's first `c` places, where the place rule asks for them. So (K) as
//! built holds both sets, and on a stream it needs only the table's length `c` and the continuation counts
//! ([`Escape::stream_table`]).
//!
//! Arithmetic is f64; every sum over bytes runs in increasing byte order, every walk over lengths in the order stated.

use crate::ntable::{self, ctx_key, Level, LevelShape, NTable, CMAX};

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
    /// The three discounts of the modified form, kept, with one outside `(0, i]` for its count `i`: every context of
    /// the length still gives `gamma(s) > 0`, so the reading is the formula's.
    OutOfRange,
    /// One discount `n1 / (n1 + 2 n2)`: a modified discount fell outside `(0, i]` and left some context of the length
    /// with `gamma(s) <= 0`, where the formula gives an unseen byte no share.
    OutOfRangePlain,
}

/// The discounts at one length: `d[0]`, `d[1]`, `d[2]` for counts 1, 2, 3 or more; `n` the counts of counts 1 to 4.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Disc {
    pub d: [f64; 3],
    pub n: [u64; 4],
    pub form: DiscForm,
}

impl Disc {
    /// The discounts from the counts of counts of `lev`'s counts. Where the formula's discounts are out of range and
    /// some context of `lev` gets `gamma(s) <= 0` from them, the plain form serves at the length.
    pub fn of(lev: &Level) -> Disc {
        let mut n = [0u64; 4];
        for &k in &lev.count {
            if (1..=4).contains(&k) {
                n[k as usize - 1] += 1;
            }
        }
        let d = Disc::from_counts(n);
        if d.form == DiscForm::OutOfRange && !(0..lev.ctx.len()).all(|i| d.gamma(lev, i) > 0.0) {
            let y = n[0] as f64 / (n[0] as f64 + 2.0 * n[1] as f64);
            return Disc { d: [y; 3], n, form: DiscForm::OutOfRangePlain };
        }
        d
    }

    /// `gamma(s) = D1 N1(s) + D2 N2(s) + D3+ N3+(s)` at context `i` of `lev`, in the order (K) forms it.
    pub fn gamma(&self, lev: &Level, i: usize) -> f64 {
        let mut ni = [0u64; 3];
        for k in lev.start[i] as usize..lev.start[i + 1] as usize {
            ni[(lev.count[k].min(3) - 1) as usize] += 1;
        }
        self.d[0] * ni[0] as f64 + self.d[1] * ni[1] as f64 + self.d[2] * ni[2] as f64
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
        // A discount outside (0, i] for a count of i is kept: the formula sets no range, and the reading sums to one
        // whatever the discounts. The form names it.
        let inside = d1 > 0.0 && d1 <= 1.0 && d2 > 0.0 && d2 <= 2.0 && d3 > 0.0 && d3 <= 3.0;
        let form = if inside { DiscForm::Modified } else { DiscForm::OutOfRange };
        Disc { d: [d1, d2, d3], n, form }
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

    /// The same table read with `donor`'s continuation counts and their discounts in place of its own (the ablation of
    /// `ke ablate`): the table's own discounts at every length stay.
    pub fn with_cont_from(table: &'a NTable, donor: &Escape) -> Escape<'a> {
        let own = Escape::new(table);
        Escape { table, cont: donor.cont.clone(), disc_raw: own.disc_raw, disc_cont: donor.disc_cont.clone() }
    }

    /// What (K) reads at a place with at least `c` bytes of history: the continuation counts at lengths 0 to `c - 1`
    /// and the table's own counts at length `c`, as one table of lengths 0 to `c` (its packed size is (K)'s bytes on a
    /// stream).
    pub fn stream_table(&self, c: usize) -> NTable {
        let mut levels = self.cont[..c].to_vec();
        levels.push(self.table.levels[c].clone());
        NTable { levels }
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
            // Disc::of never leaves gamma at zero or under; discounts set by hand can, and an unseen byte would get no
            // share: refused.
            assert!(gamma > 0.0, "(K) at length {l}: gamma {gamma} with discounts {:?}: no share for an unseen byte", disc.d);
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

/// The cut by whole contexts of lane/kn at 52676540 (`ntable::cut_contexts`, which this lane's tree does not hold),
/// copied unchanged but for the paths: contexts of length 1 to `c` are removed smallest `n(s)` first, then longest
/// first, then by place, the shortest prefix of that order that brings the packed file to `budget` bytes or under.
/// Returns the cut table and the count of contexts removed.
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
        if ntable::layout(&shapes_at(mid)).1 <= budget {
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

/// The bytes (K) holds as built for a table read at `c`: the table packed at `c` and its continuation counts packed at
/// `c - 1`.
pub fn held_with_cont(t: &NTable, c: usize) -> usize {
    let e = Escape::new(t);
    ntable::packed_size(t, c) + ntable::packed_size(&e.cont_table(c), c - 1)
}

/// `ke pursuit`'s rows "both within": the cut by contexts of `full` whose table and continuation counts together
/// ([`held_with_cont`]) fit `budget`, the table's own budget found by bisection on whole bytes, 14 halvings of
/// `[budget / 8, budget]`. Returns the table and the last bracket `(lo, hi)`: the table is the cut at `lo`, which fits,
/// and the cut at `hi` does not fit (`lo = hi = budget` when the cut at `budget` itself fits).
pub fn cut_contexts_with_cont(full: &NTable, c: usize, budget: usize) -> (NTable, usize, usize) {
    let fits = |bt: usize| -> (bool, NTable) {
        let (t, _) = cut_contexts(full, c, bt);
        (held_with_cont(&t, c) <= budget, t)
    };
    let (ok, t) = fits(budget);
    if ok {
        return (t, budget, budget);
    }
    let (mut lo, mut hi) = (budget / 8, budget);
    for _ in 0..14 {
        let mid = (lo + hi) / 2;
        if fits(mid).0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (fits(lo).1, lo, hi)
}

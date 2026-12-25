//! R46, KZ: the packing (REASON.md part 6.3, row "KZ the packing: the same counts in fewer bytes").
//!
//! THE STATEMENT OF A KNT2 FILE. A KNT2 file holds a table of counts by context (the contexts of 0 to C bytes, each
//! with the bytes seen after it and their counts) as a tree with no keys. Every number is little-endian. Nothing is
//! padded: each part starts at the byte after the part before it.
//!
//! The tree. A context of `l` bytes is written oldest byte first, `s = s[0] s[1] ... s[l-1]`, `s[l-1]` the byte just
//! before the place. Its parent is the context less its OLDEST byte, `s[1] ... s[l-1]`, of `l - 1` bytes; the byte the
//! context adds to its parent is its oldest byte `s[0]`. The root is the one context of length 0. A file holds a
//! context only with its parent (so with every shorter context that ends it), and it holds the root.
//!
//! The order of contexts. At length 0 the root alone. At length `l + 1` the contexts lie in the order of their
//! parents at length `l`, and the contexts of one parent in increasing order of the byte they add. A context's number
//! at its length is its place in that order, from 0. So the children of one context are consecutive records of the
//! next length, in increasing order of their added byte.
//!
//! The header, bytes 0 to 7: bytes 0..4 are the ASCII magic "KNT2"; bytes 4..8 a u32 `C`, the longest length (at most
//! 8).
//!
//! The directory, from byte 8: for each length `l = 0, 1, ..., C` in turn, six u32 (24 bytes): `N` the number of
//! contexts of that length; `E` the number of entries of that length; `W` the width in bytes of an entry's count (1,
//! 2, 3 or 4); `SC` the length of the side list of children; `SE` the length of the side list of entries; `SN` the
//! length of the side list of counts. The directory ends at byte `8 + 24 (C + 1)`.
//!
//! The parts of each length, after the directory, for `l = 0, 1, ..., C` in turn, each length's six parts in this
//! order:
//!
//! 1. Records: `N` records of three bytes, in the order of contexts: (a) the byte the context adds (0 for the root);
//!    (b) its number of children, the kept contexts one byte longer that end in it (0 at length `C`); (c) its number
//!    of entries less one (a context in a file has at least one entry). A number of children or of entries less one
//!    of 255 or more is written 255 (all ones) and its value is in a side list.
//! 2. Sums: `ceil(N / 64)` pairs of u32, one pair for each 64 records: pair `b` holds the number of children of the
//!    records `0 .. 64 b` (all records before record `64 b`) and the number of their entries. Pair 0 is (0, 0). They
//!    never fall.
//! 3. Entries: `E` entries of `1 + W` bytes: the byte seen after the context, then its count, `W` bytes. The entries of
//!    one context are consecutive and in increasing order of their byte; contexts' entries lie in the order of
//!    contexts. An entry's number at its length is its place, from 0. `W` is the least of 1, 2, 3, 4 at which no more
//!    than one entry in a thousand of that length lies over it (`1000 x over <= E`): an entry lies over `W` when its
//!    count is `2^(8 W) - 1` or more; such a count is written as `2^(8 W) - 1` (all ones) and its value is in a side
//!    list.
//! 4. Side list of children: `SC` pairs of u32 (the record's number, its number of children), increasing in number.
//! 5. Side list of entries: `SE` pairs of u32 (the record's number, its number of entries less one), increasing in
//!    number.
//! 6. Side list of counts: `SN` pairs of u32 (the entry's number, its count), increasing in number.
//!
//! The file ends where the last length's sixth part ends. Its size is `8 + 24 (C + 1) + sum over l of (3 N + 8
//! ceil(N / 64) + (1 + W) E + 8 (SC + SE + SN))`.
//!
//! A context's children and entries. For record `i` of length `l`, with `b = floor(i / 64)`: its children are the
//! records `cb .. cb + ch` of length `l + 1` and its entries the entries `eb .. eb + ne` of length `l`, where `ch` and
//! `ne` are its own numbers (from the side list where the field is all ones; `ne` is the field plus one) and `cb`, `eb`
//! are pair `b` of the sums plus the children and the entries of the records `64 b .. i`.
//!
//! The walk. To read the place after the bytes `h[0 .. len]` (`h[len - 1]` the latest), start at the root (length 0,
//! record 0). From the context of length `l - 1` the next is its child whose added byte is `h[len - l]`: the latest
//! byte first, then each next older byte; a binary search on the added bytes of its children. The walk stops at the first byte with
//! no such child, or at the length asked. It meets every context of the file that ends at the place, the shortest
//! first, and no other.
//!
//! A file refuses to open ([`TreeError`]) on: a magic other than "KNT2"; a `C` over 8 or a `W` outside 1..4; a
//! directory or a part that runs past the file's end, or bytes after the last part; a length 0 that is not the root
//! alone; sums that fall (or a pair 0 not zero); sums that disagree with the records; children that do not add up to
//! the next length's contexts or entries to the length's own; a side list out of order (numbers not strictly
//! increasing, or a number past its part); a side list that does not name exactly the fields of all ones of its part,
//! each with a value of at least the field's all ones; children of one parent whose added bytes do not strictly
//! increase, or entries of one context whose bytes do not strictly increase; a count of 0. Every refusal is checked
//! before any field is read through a side list, so no damaged file stops the reader with a panic. The file has no
//! checksum: a count, a side-list value, an entry's byte or an added byte changed to another value that keeps these
//! rules opens, and the reading is wrong with no error.
//!
//! What a cut holds. [`pack`] writes any [`NTable`] whose contexts all have their parents and at least one entry; the
//! sum `n(s)` of a context is not written and is the sum of its counts. The reading ([`TreeKq`]) is KQ's
//! ([`crate::nprune`]): its place rule and its arithmetic, the same operations in the same order, with the counts of
//! each context visited by the walk read from its entries, `n(s)` and the counts of `1`, `2` and `3 or more` summed
//! from them as they are read, and the discounts of each length formed from the file's own counts of counts by
//! [`crate::nescape::Disc::of`]'s rule. KQ's two
//! files are two trees in this layout: the first holds the counts K reads at 0 to `C` bytes, the second the plain
//! counts at 0 to 3 bytes for a window's first places.
//!
//! KZ's cut ([`build`]): KQ's order of whole contexts with KQ's returns, the shortest prefix after which the two
//! trees together are within the budget, found by an exact scan of every removal (the trees' sizes are formed from
//! tallies a length: contexts, entries, counts at or over 255, 65,535 and 16,777,215, contexts with 255 children or
//! more, contexts of 256 entries).

use crate::nescape::{Disc, DiscForm};
use crate::nprune::{self, place_rule, Kq};
use crate::ntable::{Level, NTable, CMAX};

/// The magic of a KNT2 file.
pub const MAGIC: &[u8; 4] = b"KNT2";
/// Records between two kept sums.
pub const SUM_EVERY: usize = 64;

#[inline]
fn ones(w: usize) -> u64 {
    (1u64 << (8 * w)) - 1
}

#[inline]
fn rd(buf: &[u8], at: usize, w: usize) -> u64 {
    let mut v = 0u64;
    for k in 0..w {
        v |= (buf[at + k] as u64) << (8 * k);
    }
    v
}

#[inline]
fn put(buf: &mut Vec<u8>, v: u64, w: usize) {
    buf.extend_from_slice(&v.to_le_bytes()[..w]);
}

/// The least width of 1 to 4 at which no more than one entry in a thousand lies over it; `over[w - 1]` is the count
/// of entries at or over `2^(8 w) - 1`.
pub fn width_of(over: [usize; 3], e: usize) -> usize {
    for w in 1..=3 {
        if 1000 * over[w - 1] <= e {
            return w;
        }
    }
    4
}

/// The parts of one length, as the directory gives them.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Dir {
    pub n: usize,
    pub e: usize,
    pub w: usize,
    pub sc: usize,
    pub se: usize,
    pub sn: usize,
}

impl Dir {
    pub fn nsums(&self) -> usize {
        self.n.div_ceil(SUM_EVERY)
    }
    /// The bytes of this length's six parts.
    pub fn bytes(&self) -> usize {
        3 * self.n + 8 * self.nsums() + (1 + self.w) * self.e + 8 * (self.sc + self.se + self.sn)
    }
    /// The bytes that go with contexts (records, sums, the two side lists of records) and with entries.
    pub fn split(&self) -> (usize, usize) {
        (3 * self.n + 8 * self.nsums() + 8 * (self.sc + self.se), (1 + self.w) * self.e + 8 * self.sn)
    }
}

fn header_bytes(c: usize) -> usize {
    8 + 24 * (c + 1)
}

/// The tallies of one length that fix its parts.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Tally {
    pub n: usize,
    pub e: usize,
    /// Counts at or over 255, 65,535, 16,777,215.
    pub over: [usize; 3],
    /// Contexts with 255 children or more.
    pub kids255: usize,
    /// Contexts with 256 entries or more (entries less one at 255 or more).
    pub ent256: usize,
}

impl Tally {
    #[inline]
    fn count(&mut self, v: u64, s: isize) {
        for w in 1..=3 {
            if v >= ones(w) {
                self.over[w - 1] = (self.over[w - 1] as isize + s) as usize;
            }
        }
    }
    pub fn dir(&self) -> Dir {
        let w = width_of(self.over, self.e);
        let sn = if w == 4 { 0 } else { self.over[w - 1] };
        Dir { n: self.n, e: self.e, w, sc: self.kids255, se: self.ent256, sn }
    }
}

/// The size of a file from its tallies.
pub fn size_of(tal: &[Tally]) -> usize {
    header_bytes(tal.len() - 1) + tal.iter().map(|t| t.dir().bytes()).sum::<usize>()
}

/// The number of children of each context of `t` (in key order), lengths 0 to `C`; `Err` when a context's parent is
/// not in the table.
pub fn children(t: &NTable) -> Result<Vec<Vec<u32>>, String> {
    let c = t.order();
    let mut kids: Vec<Vec<u32>> = t.levels.iter().map(|l| vec![0u32; l.ctx.len()]).collect();
    for l in 1..=c {
        for &key in &t.levels[l].ctx {
            let j = t.levels[l - 1].find(nprune::suffix(key, l)).ok_or_else(|| format!("length {l}: a context without its parent"))?;
            kids[l - 1][j] += 1;
        }
    }
    Ok(kids)
}

/// The tallies of `t`, from its counts and its children.
pub fn tallies(t: &NTable, kids: &[Vec<u32>]) -> Vec<Tally> {
    t.levels
        .iter()
        .enumerate()
        .map(|(l, lev)| {
            let mut s = Tally { n: lev.ctx.len(), e: lev.byte.len(), ..Tally::default() };
            for &v in &lev.count {
                s.count(v as u64, 1);
            }
            for i in 0..lev.ctx.len() {
                if kids[l][i] >= 255 {
                    s.kids255 += 1;
                }
                if lev.start[i + 1] - lev.start[i] >= 256 {
                    s.ent256 += 1;
                }
            }
            s
        })
        .collect()
}

/// The bytes [`pack`] writes for `t`, without writing.
pub fn size(t: &NTable) -> usize {
    let kids = children(t).expect("every context's parent is in the table");
    size_of(&tallies(t, &kids))
}

/// The directory [`pack`] writes for `t`.
pub fn dirs(t: &NTable) -> Vec<Dir> {
    let kids = children(t).expect("every context's parent is in the table");
    tallies(t, &kids).iter().map(|s| s.dir()).collect()
}

/// `perm[l]`: the contexts of length `l` of `t` (their indices in key order) in the order of the tree, and
/// `kids[l][i]` the children of context `i` (key order).
fn tree_order(t: &NTable) -> Result<(Vec<Vec<u32>>, Vec<Vec<u32>>), String> {
    let c = t.order();
    let kids = children(t)?;
    let mut perm: Vec<Vec<u32>> = vec![vec![0]];
    let mut pos: Vec<u32> = vec![0];
    for l in 1..=c {
        let lev = &t.levels[l];
        let mut v: Vec<(u32, u8, u32)> = Vec::with_capacity(lev.ctx.len());
        for (i, &key) in lev.ctx.iter().enumerate() {
            let j = t.levels[l - 1].find(nprune::suffix(key, l)).expect("checked by children");
            v.push((pos[j], (key >> (8 * (l - 1))) as u8, i as u32));
        }
        v.sort_unstable_by_key(|k| (k.0, k.1));
        let mut p = vec![0u32; lev.ctx.len()];
        for (r, k) in v.iter().enumerate() {
            p[k.2 as usize] = r as u32;
        }
        perm.push(v.into_iter().map(|k| k.2).collect());
        pos = p;
    }
    Ok((perm, kids))
}

/// The KNT2 file of `t` (lengths 0 to `t.order()`), the module's statement. Errors: length 0 not the root alone, a
/// context without its parent or without an entry, `C` over 8.
pub fn pack(t: &NTable) -> Result<Vec<u8>, String> {
    let c = t.order();
    if c > CMAX {
        return Err(format!("C = {c} is over {CMAX}"));
    }
    if t.levels[0].ctx != [0] {
        return Err("length 0 is not the root alone".into());
    }
    for (l, lev) in t.levels.iter().enumerate() {
        if (0..lev.ctx.len()).any(|i| lev.start[i + 1] == lev.start[i]) {
            return Err(format!("length {l}: a context with no entry"));
        }
    }
    let (perm, kids) = tree_order(t)?;
    let dir: Vec<Dir> = tallies(t, &kids).iter().map(|s| s.dir()).collect();
    let mut buf: Vec<u8> = Vec::with_capacity(size_of(&tallies(t, &kids)));
    buf.extend_from_slice(MAGIC);
    put(&mut buf, c as u64, 4);
    for d in &dir {
        for v in [d.n, d.e, d.w, d.sc, d.se, d.sn] {
            put(&mut buf, v as u64, 4);
        }
    }
    for l in 0..=c {
        let (lev, d) = (&t.levels[l], dir[l]);
        let (mut side_c, mut side_e, mut side_n) = (Vec::new(), Vec::new(), Vec::new());
        let mut sums: Vec<(u64, u64)> = Vec::with_capacity(d.nsums());
        let (mut cb, mut eb) = (0u64, 0u64);
        for (r, &i) in perm[l].iter().enumerate() {
            let i = i as usize;
            let ch = kids[l][i] as u64;
            let ne = (lev.start[i + 1] - lev.start[i]) as u64;
            if r % SUM_EVERY == 0 {
                sums.push((cb, eb)); // the records before record r
            }
            buf.push(if l == 0 { 0 } else { (lev.ctx[i] >> (8 * (l - 1))) as u8 });
            if ch >= 255 {
                buf.push(255);
                side_c.push((r as u64, ch));
            } else {
                buf.push(ch as u8);
            }
            if ne - 1 >= 255 {
                buf.push(255);
                side_e.push((r as u64, ne - 1));
            } else {
                buf.push((ne - 1) as u8);
            }
            cb += ch;
            eb += ne;
        }
        for &(a, b) in &sums {
            put(&mut buf, a, 4);
            put(&mut buf, b, 4);
        }
        let mut k = 0u64;
        let top = ones(d.w);
        for &i in &perm[l] {
            let i = i as usize;
            for q in lev.start[i] as usize..lev.start[i + 1] as usize {
                buf.push(lev.byte[q]);
                let v = lev.count[q] as u64;
                if v >= top {
                    put(&mut buf, top, d.w);
                    side_n.push((k, v));
                } else {
                    put(&mut buf, v, d.w);
                }
                k += 1;
            }
        }
        for list in [&side_c, &side_e, &side_n] {
            for &(a, b) in list.iter() {
                put(&mut buf, a, 4);
                put(&mut buf, b, 4);
            }
        }
        debug_assert_eq!((side_c.len(), side_e.len(), side_n.len()), (d.sc, d.se, d.sn));
    }
    Ok(buf)
}

/// Why a file is refused.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum TreeError {
    /// The first four bytes are not "KNT2".
    BadMagic,
    /// `C` over 8, or a width outside 1..4 at the length given.
    BadHeader(String),
    /// The directory (`None`) or a part of the length given runs past the file's end.
    RunsPast(Option<usize>),
    /// Bytes after the last part.
    Trailing(usize),
    /// Length 0 is not the root alone.
    Root,
    /// At the length given, pair `b` of the sums falls below pair `b - 1` (or pair 0 is not zero).
    SumsFall { length: usize, pair: usize },
    /// At the length given, pair `b` of the sums disagrees with the records before it.
    SumsWrong { length: usize, pair: usize },
    /// At the length given, the children do not add up to the next length's contexts, or the entries to `E`.
    CountsWrong(usize),
    /// At the length given, the side list named is out of order or names a number past its part.
    SideOrder { length: usize, list: &'static str },
    /// At the length given, the side list named misses a field of all ones, names a field that is not all ones, or
    /// holds a value its field could hold.
    SideMismatch { length: usize, list: &'static str },
    /// At the length given, the children of one parent do not increase in their added byte (`part` "children"), or
    /// the entries of one context do not increase in their byte (`part` "entries").
    Order { length: usize, part: &'static str },
    /// At the length given, the entry given has a count of 0.
    ZeroCount { length: usize, entry: usize },
}

impl std::fmt::Display for TreeError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{self:?}")
    }
}

/// A KNT2 file opened in place: the directory and the parts' places are the only things taken out of it.
pub struct Tree {
    pub buf: Vec<u8>,
    pub c: usize,
    pub dir: Vec<Dir>,
    /// For each length the offsets of its six parts: records, sums, entries, side children, side entries, side counts.
    pub off: Vec<[usize; 6]>,
}

/// A context the walk meets: its length, its number, its first entry and its number of entries.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Node {
    pub l: usize,
    pub i: usize,
    pub ea: usize,
    pub ne: usize,
}

impl Tree {
    pub fn open(buf: Vec<u8>) -> Result<Tree, TreeError> {
        if buf.len() < 4 || &buf[0..4] != MAGIC {
            return Err(TreeError::BadMagic);
        }
        if buf.len() < 8 {
            return Err(TreeError::RunsPast(None));
        }
        let c = rd(&buf, 4, 4) as usize;
        if c > CMAX {
            return Err(TreeError::BadHeader(format!("C = {c}")));
        }
        if buf.len() < header_bytes(c) {
            return Err(TreeError::RunsPast(None));
        }
        let mut dir = Vec::with_capacity(c + 1);
        for l in 0..=c {
            let f = |k: usize| rd(&buf, 8 + 24 * l + 4 * k, 4) as usize;
            let d = Dir { n: f(0), e: f(1), w: f(2), sc: f(3), se: f(4), sn: f(5) };
            if !(1..=4).contains(&d.w) {
                return Err(TreeError::BadHeader(format!("length {l}: W = {}", d.w)));
            }
            dir.push(d);
        }
        let mut off = Vec::with_capacity(c + 1);
        let mut at = header_bytes(c);
        for (l, d) in dir.iter().enumerate() {
            let rec = at;
            let sums = rec.checked_add(d.n.checked_mul(3).ok_or(TreeError::RunsPast(Some(l)))?).ok_or(TreeError::RunsPast(Some(l)))?;
            let ent = sums + 8 * d.nsums();
            let sc = ent.checked_add(d.e.checked_mul(1 + d.w).ok_or(TreeError::RunsPast(Some(l)))?).ok_or(TreeError::RunsPast(Some(l)))?;
            let se = sc.checked_add(8 * d.sc).ok_or(TreeError::RunsPast(Some(l)))?;
            let sn = se.checked_add(8 * d.se).ok_or(TreeError::RunsPast(Some(l)))?;
            at = sn.checked_add(8 * d.sn).ok_or(TreeError::RunsPast(Some(l)))?;
            if at > buf.len() {
                return Err(TreeError::RunsPast(Some(l)));
            }
            off.push([rec, sums, ent, sc, se, sn]);
        }
        if at != buf.len() {
            return Err(TreeError::Trailing(buf.len() - at));
        }
        if dir[0].n != 1 {
            return Err(TreeError::Root);
        }
        let tree = Tree { buf, c, dir, off };
        for l in 0..=c {
            for (list, name, len) in [(3usize, "children", tree.dir[l].sc), (4, "entries", tree.dir[l].se), (5, "counts", tree.dir[l].sn)] {
                let lim = if list == 5 { tree.dir[l].e } else { tree.dir[l].n };
                let mut prev: Option<u64> = None;
                for k in 0..len {
                    let num = rd(&tree.buf, tree.off[l][list] + 8 * k, 4);
                    if prev.is_some_and(|p| num <= p) || num as usize >= lim {
                        return Err(TreeError::SideOrder { length: l, list: name });
                    }
                    prev = Some(num);
                }
            }
            for (list, name) in [(3usize, "children"), (4, "entries"), (5, "counts")] {
                if !tree.side_matches(l, list) {
                    return Err(TreeError::SideMismatch { length: l, list: name });
                }
            }
            let d = tree.dir[l];
            for b in 0..d.nsums() {
                let (cb, eb) = tree.sum(l, b);
                let fall = if b == 0 { cb != 0 || eb != 0 } else { cb < tree.sum(l, b - 1).0 || eb < tree.sum(l, b - 1).1 };
                if fall {
                    return Err(TreeError::SumsFall { length: l, pair: b });
                }
            }
            let next = if l < c { tree.dir[l + 1].n } else { 0 };
            let (mut cb, mut eb) = (0usize, 0usize);
            for i in 0..d.n {
                if i % SUM_EVERY == 0 && tree.sum(l, i / SUM_EVERY) != (cb, eb) {
                    return Err(TreeError::SumsWrong { length: l, pair: i / SUM_EVERY });
                }
                let (ch, ne) = (tree.kids(l, i), tree.nent(l, i));
                if cb + ch > next || eb + ne > d.e {
                    return Err(TreeError::CountsWrong(l));
                }
                if (cb + 1..cb + ch).any(|j| tree.added(l + 1, j) <= tree.added(l + 1, j - 1)) {
                    return Err(TreeError::Order { length: l + 1, part: "children" });
                }
                if (eb + 1..eb + ne).any(|k| tree.byte(l, k) <= tree.byte(l, k - 1)) {
                    return Err(TreeError::Order { length: l, part: "entries" });
                }
                cb += ch;
                eb += ne;
            }
            if cb != next || eb != d.e {
                return Err(TreeError::CountsWrong(l));
            }
            if let Some(k) = (0..d.e).find(|&k| tree.count(l, k) == 0) {
                return Err(TreeError::ZeroCount { length: l, entry: k });
            }
        }
        Ok(tree)
    }

    /// Whether side list `list` (3 children, 4 entries less one, 5 counts) of length `l` names exactly the fields of
    /// all ones of its part, each with a value its field could not hold. The list's numbers are already checked
    /// strictly increasing and inside the part.
    fn side_matches(&self, l: usize, list: usize) -> bool {
        let d = self.dir[l];
        let (len, lim, top) = match list {
            3 => (d.sc, d.n, 255u64),
            4 => (d.se, d.n, 255u64),
            _ => (d.sn, d.e, ones(d.w)),
        };
        let base = self.off[l][list];
        let mut k = 0usize;
        for num in 0..lim {
            let full = match list {
                3 => self.buf[self.off[l][0] + 3 * num + 1] == 255,
                4 => self.buf[self.off[l][0] + 3 * num + 2] == 255,
                _ => rd(&self.buf, self.off[l][2] + (1 + d.w) * num + 1, d.w) == top,
            };
            let listed = k < len && rd(&self.buf, base + 8 * k, 4) as usize == num;
            if full != listed {
                return false;
            }
            if listed {
                if rd(&self.buf, base + 8 * k + 4, 4) < top {
                    return false;
                }
                k += 1;
            }
        }
        true
    }

    #[inline]
    fn sum(&self, l: usize, b: usize) -> (usize, usize) {
        let at = self.off[l][1] + 8 * b;
        (rd(&self.buf, at, 4) as usize, rd(&self.buf, at + 4, 4) as usize)
    }

    /// The value of a side list (`list` 3, 4 or 5) at the number given.
    #[inline]
    fn side(&self, l: usize, list: usize, num: usize) -> u64 {
        let len = [0, 0, 0, self.dir[l].sc, self.dir[l].se, self.dir[l].sn][list];
        let base = self.off[l][list];
        let (mut lo, mut hi) = (0usize, len);
        while lo < hi {
            let mid = (lo + hi) / 2;
            let k = rd(&self.buf, base + 8 * mid, 4) as usize;
            if k < num {
                lo = mid + 1;
            } else if k > num {
                hi = mid;
            } else {
                return rd(&self.buf, base + 8 * mid + 4, 4);
            }
        }
        panic!("length {l}: number {num} is all ones and not in side list {list}")
    }

    /// The byte record `i` of length `l` adds.
    #[inline]
    pub fn added(&self, l: usize, i: usize) -> u8 {
        self.buf[self.off[l][0] + 3 * i]
    }

    /// The number of children of record `i` of length `l`.
    #[inline]
    pub fn kids(&self, l: usize, i: usize) -> usize {
        let f = self.buf[self.off[l][0] + 3 * i + 1];
        if f == 255 {
            self.side(l, 3, i) as usize
        } else {
            f as usize
        }
    }

    /// The number of entries of record `i` of length `l`.
    #[inline]
    pub fn nent(&self, l: usize, i: usize) -> usize {
        let f = self.buf[self.off[l][0] + 3 * i + 2];
        if f == 255 {
            self.side(l, 4, i) as usize + 1
        } else {
            f as usize + 1
        }
    }

    /// The first child and the first entry of record `i` of length `l`.
    #[inline]
    pub fn place(&self, l: usize, i: usize) -> (usize, usize) {
        let b = i / SUM_EVERY;
        let (mut cb, mut eb) = self.sum(l, b);
        for j in b * SUM_EVERY..i {
            cb += self.kids(l, j);
            eb += self.nent(l, j);
        }
        (cb, eb)
    }

    /// The byte of entry `k` of length `l`.
    #[inline]
    pub fn byte(&self, l: usize, k: usize) -> u8 {
        self.buf[self.off[l][2] + (1 + self.dir[l].w) * k]
    }

    /// The count of entry `k` of length `l`.
    #[inline]
    pub fn count(&self, l: usize, k: usize) -> u32 {
        let w = self.dir[l].w;
        let v = rd(&self.buf, self.off[l][2] + (1 + w) * k + 1, w);
        if v == ones(w) {
            self.side(l, 5, k) as u32
        } else {
            v as u32
        }
    }

    /// The walk from the root along `hist` (the latest byte first), to length `maxl` at most: the contexts of the
    /// file that end at the place, the shortest first, written into `out`; returns how many.
    #[inline]
    pub fn walk(&self, hist: &[u8], maxl: usize, out: &mut [Node; CMAX + 1]) -> usize {
        let maxl = maxl.min(self.c).min(hist.len());
        let (mut cb, eb) = self.place(0, 0);
        out[0] = Node { l: 0, i: 0, ea: eb, ne: self.nent(0, 0) };
        let mut nk = self.kids(0, 0);
        let mut got = 1;
        for l in 1..=maxl {
            let y = hist[hist.len() - l];
            let (mut lo, mut hi) = (cb, cb + nk);
            let mut found = None;
            while lo < hi {
                let mid = (lo + hi) / 2;
                let b = self.added(l, mid);
                if b < y {
                    lo = mid + 1;
                } else if b > y {
                    hi = mid;
                } else {
                    found = Some(mid);
                    break;
                }
            }
            let Some(i) = found else { break };
            let (c2, e2) = self.place(l, i);
            out[got] = Node { l, i, ea: e2, ne: self.nent(l, i) };
            got += 1;
            cb = c2;
            nk = self.kids(l, i);
        }
        got
    }

    /// The table the file holds, contexts in key order (for the round trip).
    pub fn to_table(&self) -> NTable {
        let mut levels = Vec::with_capacity(self.c + 1);
        let mut keys: Vec<u64> = vec![0];
        for l in 0..=self.c {
            let d = self.dir[l];
            let mut rows: Vec<(u64, usize)> = (0..d.n).map(|i| (keys[i], i)).collect();
            let mut next = Vec::new();
            for i in 0..d.n {
                let (cb, _) = self.place(l, i);
                for j in cb..cb + self.kids(l, i) {
                    next.push(((self.added(l + 1, j) as u64) << (8 * l)) | keys[i]);
                }
            }
            rows.sort_unstable();
            let mut lev = Level::default();
            for (key, i) in rows {
                let (_, ea) = self.place(l, i);
                lev.ctx.push(key);
                lev.start.push(lev.byte.len() as u32);
                let mut tot = 0u64;
                for k in ea..ea + self.nent(l, i) {
                    lev.byte.push(self.byte(l, k));
                    let v = self.count(l, k);
                    lev.count.push(v);
                    tot += v as u64;
                }
                lev.total.push(tot);
            }
            lev.start.push(lev.byte.len() as u32);
            levels.push(lev);
            keys = next;
        }
        NTable { levels }
    }

    /// The discounts of each length from the file's own counts of counts, by [`Disc::of`]'s rule (lane/ke at
    /// 94726a7dd): the modified form, kept when out of range, and the plain form at a length where the kept discounts
    /// leave some context of the file with `gamma(s) <= 0`.
    pub fn discounts(&self) -> Vec<Disc> {
        (0..=self.c)
            .map(|l| {
                let mut n = [0u64; 4];
                for k in 0..self.dir[l].e {
                    let v = self.count(l, k);
                    if (1..=4).contains(&v) {
                        n[v as usize - 1] += 1;
                    }
                }
                let d = Disc::from_counts(n);
                if d.form == DiscForm::OutOfRange && !(0..self.dir[l].n).all(|i| self.gamma(&d, l, i) > 0.0) {
                    let y = n[0] as f64 / (n[0] as f64 + 2.0 * n[1] as f64);
                    return Disc { d: [y; 3], n, form: DiscForm::OutOfRangePlain };
                }
                d
            })
            .collect()
    }

    /// `gamma(s)` of record `i` of length `l` under the discounts `d`, in the order [`Disc::gamma`] forms it.
    fn gamma(&self, d: &Disc, l: usize, i: usize) -> f64 {
        let (_, ea) = self.place(l, i);
        let mut ni = [0u64; 3];
        for k in ea..ea + self.nent(l, i) {
            ni[(self.count(l, k).min(3) - 1) as usize] += 1;
        }
        d.d[0] * ni[0] as f64 + d.d[1] * ni[1] as f64 + d.d[2] * ni[2] as f64
    }
}

/// One length of K on a context the walk met: nprune's `length_dist`, its operations in their order, with `n(s)`
/// summed from the entries.
#[inline]
fn node_dist(t: &Tree, nd: &Node, disc: &Disc, out: &mut [f64; 256], ax: &mut [f64; 256]) {
    let l = nd.l;
    let mut n = 0u64;
    for k in nd.ea..nd.ea + nd.ne {
        n += t.count(l, k) as u64;
    }
    if n == 0 {
        return;
    }
    let mut ni = [0u64; 3];
    ax.fill(0.0);
    for k in nd.ea..nd.ea + nd.ne {
        let cnt = t.count(l, k);
        ni[(cnt.min(3) - 1) as usize] += 1;
        ax[t.byte(l, k) as usize] = (cnt as f64 - disc.of_count(cnt)).max(0.0);
    }
    let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;
    let nf = n as f64;
    for x in 0..256 {
        out[x] = (ax[x] + gamma * out[x]) / nf;
    }
}

/// One length of K for one byte: nprune's `length_prob`, its operations in their order.
#[inline]
fn node_prob(t: &Tree, nd: &Node, disc: &Disc, x: u8, p: f64) -> f64 {
    let l = nd.l;
    let mut n = 0u64;
    let mut ni = [0u64; 3];
    let mut axx = 0.0f64;
    for k in nd.ea..nd.ea + nd.ne {
        let cnt = t.count(l, k);
        n += cnt as u64;
        ni[(cnt.min(3) - 1) as usize] += 1;
        if t.byte(l, k) == x {
            axx = (cnt as f64 - disc.of_count(cnt)).max(0.0);
        }
    }
    if n == 0 {
        return p;
    }
    let g = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;
    (axx + g * p) / n as f64
}

/// KQ's reading on two trees: the first (K's counts, 0 to `C`) and the second (plain counts, 0 to 3).
pub struct TreeKq {
    pub c: usize,
    pub first: Tree,
    pub plain: Tree,
    pub disc: Vec<Disc>,
    pub disc_plain: Vec<Disc>,
}

impl TreeKq {
    pub fn open(first: Vec<u8>, plain: Vec<u8>) -> Result<TreeKq, TreeError> {
        let first = Tree::open(first)?;
        let plain = Tree::open(plain)?;
        let disc = first.discounts();
        let disc_plain = plain.discounts();
        Ok(TreeKq { c: first.c, first, plain, disc, disc_plain })
    }

    /// K's distribution after `hist`, KQ's place rule: the walk on the first tree to the top (the top less one when
    /// the top is read on the plain counts), then the plain tree's context at the top.
    pub fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        let (top, on_plain) = place_rule(self.c, hist.len());
        out.fill(1.0 / 256.0);
        let mut ax = [0f64; 256];
        let mut nodes = [Node::default(); CMAX + 1];
        let firstmax = if on_plain { top as isize - 1 } else { top as isize };
        if firstmax >= 0 {
            let got = self.first.walk(hist, firstmax as usize, &mut nodes);
            for nd in &nodes[..got] {
                node_dist(&self.first, nd, &self.disc[nd.l], out, &mut ax);
            }
            if !on_plain {
                return;
            }
        }
        if on_plain {
            let got = self.plain.walk(hist, top, &mut nodes);
            if got == top + 1 {
                node_dist(&self.plain, &nodes[top], &self.disc_plain[top], out, &mut ax);
            }
        }
    }

    /// K's probability of one byte after `hist`.
    pub fn prob(&self, hist: &[u8], x: u8) -> f64 {
        let (top, on_plain) = place_rule(self.c, hist.len());
        let mut p = 1.0 / 256.0;
        let mut nodes = [Node::default(); CMAX + 1];
        let firstmax = if on_plain { top as isize - 1 } else { top as isize };
        if firstmax >= 0 {
            let got = self.first.walk(hist, firstmax as usize, &mut nodes);
            for nd in &nodes[..got] {
                p = node_prob(&self.first, nd, &self.disc[nd.l], x, p);
            }
            if !on_plain {
                return p;
            }
        }
        if on_plain {
            let got = self.plain.walk(hist, top, &mut nodes);
            if got == top + 1 {
                p = node_prob(&self.plain, &nodes[top], &self.disc_plain[top], x, p);
            }
        }
        p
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

/// The trees' sizes after each removal of KQ's order: `sizes[m]` is the first tree's bytes with the first `m`
/// contexts of the order removed (with KQ's returns); `plain` the second tree's bytes.
pub struct Scan {
    pub sizes: Vec<u32>,
    pub plain: usize,
}

/// The exact scan (the module's statement, "KZ's cut"): KQ's order on `t` (its order is `C`), K's counts `kc`, each
/// removal applied with KQ's return, the first tree's size formed from the tallies after every removal.
pub fn scan(t: &NTable, kc: &[Level], order: &[(u64, u8, u32, u32)]) -> Scan {
    let c = t.order();
    let plain = size(&t.upto(c.min(nprune::PLAIN_MAX)));
    let mut a: Vec<Level> = kc.to_vec();
    let kc_table = NTable { levels: a.clone() };
    let mut kids = children(&kc_table).expect("K's counts keep every parent");
    drop(kc_table);
    let mut tal = tallies(&NTable { levels: a.clone() }, &kids);
    let mut sizes = Vec::with_capacity(order.len() + 1);
    sizes.push(size_of(&tal) as u32);
    let mut gone: Vec<Vec<bool>> = a.iter().map(|l| vec![false; l.ctx.len()]).collect();
    for &(_, _, l, ti) in order {
        let (l, key) = (l as usize, t.levels[l as usize].ctx[ti as usize]);
        let (lo, hi) = a.split_at_mut(l);
        let (cur, below) = (&hi[0], &mut lo[l - 1]);
        if let Some(i) = cur.find(key) {
            assert_eq!(kids[l][i], 0, "the order removed a context before a longer one that ends in it");
            gone[l][i] = true;
            let (ca, cb) = (cur.start[i] as usize, cur.start[i + 1] as usize);
            tal[l].n -= 1;
            tal[l].e -= cb - ca;
            if cb - ca >= 256 {
                tal[l].ent256 -= 1;
            }
            let j = below.find(nprune::suffix(key, l)).expect("the shorter context holds the longer one's bytes");
            assert!(!gone[l - 1][j]);
            if kids[l - 1][j] >= 255 {
                tal[l - 1].kids255 -= 1;
            }
            kids[l - 1][j] -= 1;
            if kids[l - 1][j] >= 255 {
                tal[l - 1].kids255 += 1;
            }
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
        }
        sizes.push(size_of(&tal) as u32);
    }
    Scan { sizes, plain }
}

/// A built cut of KZ: the reading's tables, the contexts removed and where, the two trees' bytes.
pub struct Built {
    pub kq: Kq,
    pub m: usize,
    pub removed_at: Vec<usize>,
    pub first_bytes: usize,
    pub plain_bytes: usize,
}

/// The cut after the first `m` contexts of KQ's order, checked against the scan's size.
pub fn cut_at(t: &NTable, kc: &[Level], rank: &[Vec<u32>], sc: &Scan, m: usize) -> Result<Built, String> {
    let c = t.order();
    let mask = nprune::removed_mask(t, c, rank, m);
    if nprune::mask_breaks(t, c, &mask) > 0 {
        return Err("the removed set breaks the closure: a row problem; STOP".into());
    }
    let kq = nprune::cut_with(t, kc, &mask);
    let first_bytes = size(&kq.first);
    if first_bytes != sc.sizes[m] as usize {
        return Err(format!("the first tree is {first_bytes} bytes, the scan formed {}", sc.sizes[m]));
    }
    let plain_bytes = size(&kq.plain);
    if plain_bytes != sc.plain {
        return Err(format!("the second tree is {plain_bytes} bytes, the scan formed {}", sc.plain));
    }
    let removed_at = mask.iter().map(|v| v.iter().filter(|&&r| r).count()).collect();
    Ok(Built { kq, m, removed_at, first_bytes, plain_bytes })
}

/// The shortest prefix whose two trees together are within `budget`.
pub fn prefix_for(sc: &Scan, budget: usize) -> Option<usize> {
    sc.sizes.iter().position(|&s| s as usize + sc.plain <= budget)
}

/// KQ's order, its ranks and K's counts on `t`, the closure checked.
pub fn prepare(t: &NTable) -> Result<(Vec<Level>, Vec<(u64, u8, u32, u32)>, Vec<Vec<u32>>), String> {
    let c = t.order();
    let kc = nprune::k_counts(t);
    let order = nprune::context_order(t, c);
    let rank = nprune::ranks(t, c, &order);
    let breaks = nprune::order_breaks(t, c, &rank);
    if breaks > 0 {
        return Err(format!("the order breaks the closure at {breaks} pairs: a row problem; STOP"));
    }
    Ok((kc, order, rank))
}

/// KZ's cut of the uncut table `t` (order `C`) within `budget` bytes of the two trees together.
pub fn build(t: &NTable, budget: usize) -> Result<Built, String> {
    let (kc, order, rank) = prepare(t)?;
    let sc = scan(t, &kc, &order);
    drop(order);
    let m = prefix_for(&sc, budget).ok_or("no prefix of the order fits the budget")?;
    cut_at(t, &kc, &rank, &sc, m)
}

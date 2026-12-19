//! The referee for the draw-buffer ABI (`engine/kernel/DRAW_ABI.md`, FROZEN 2026-12-03), written from the contract alone.
//!
//! [`Draw`] is the buffer as the contract defines it: the 52-byte record (R1), the 24-byte row and its order (R3, R4), the
//! per-build cap with tagged records protected (R8), the bad-kind skip (R9), the non-finite rule of the put path (R10),
//! the counters `draw_dropped`, `draw_skipped`, `draw_zeroed` (zeroed by a build) and `draw_refusals` (zeroed only by
//! instantiation), the kind partition of a tile (section 2, passes 1 to 3, written here as one selection and one grouping)
//! and the frame digest (R5), folded by hand in [`Draw::digest`]. [`Draw::frame_digest`] builds the same frame as
//! hand-assembled `holon_draw::Batch`es, one per row in table order, and returns `holon_draw::Frame::digest`; the two are
//! asserted equal wherever a build is pinned.
//!
//! WHAT THE DIGEST CERTIFIES (R6). The equality `digest() == frame_digest()` certifies the fold, the row order, the tile ids,
//! the counts and every record byte against the referee's bytes. It does NOT certify that `Scene::frame` would produce this
//! frame: the kernel writes bytes `Scene::frame` cannot (coarse holon flags 3 in S0/S1/S2/S1R, S0 coarse Quads flags 2,
//! flags bit 2 of S3/S4), and the referee models neither `Scene::frame`'s pinned split rule, its decoration drop nor image
//! slots beyond R4's statement. The digest also does not hash `first`, layer, screen, pinned, coarse or pad: those are
//! checked by the row comparison (DG3), not by the digest.

use holon_draw::{Batch, Frame, Instance, Kind, KINDS, PARAMS_NEUTRAL};

/// Bytes of one record (R1).
pub const RECORD: usize = 52;
/// Records `DRAWBUF` holds (R2).
pub const BUF_RECORDS: u32 = 65536;
/// Bytes of one row (R3).
pub const ROW_BYTES: usize = 24;
/// Rows `DRAWTAB` holds (R3); a derived bound, unreachable.
pub const ROWS_MAX: usize = 64;
/// `DRAWBUF` (section 4).
pub const DRAWBUF: u32 = 0x1F1_0000;
/// `DRAWTAB`.
pub const DRAWTAB: u32 = 0x225_0000;
/// The end of the ABI's last page.
pub const MEM_END: u32 = 0x226_0000;
/// The end of the region the two-tile hook protects: `DRAWTAB + 0x800` (rows and scratch).
pub const GUARD_END: u32 = 0x225_0800;
/// `MARKS3` (`00_memory.wat:35`).
pub const MARKS3: u32 = 0x190_0000;
/// FNV-1a 64 offset basis, and its prime.
pub const BASIS: u64 = 0xcbf2_9ce4_8422_2325;
pub const PRIME: u64 = 0x0000_0100_0000_01b3;

/// Tile ids (R7).
pub const TILE_S0: u64 = 0x4B00;
pub const TILE_S1: u64 = 0x4B01;
pub const TILE_S2: u64 = 0x4B02;
pub const TILE_S3: u64 = 0x4B03;
pub const TILE_S4: u64 = 0x4B04;
pub const TILE_S1R: u64 = 0x4B05;
/// The two tiles of `draw_test_two_tiles`.
pub const TILE_A: u64 = 0x4BF0;
pub const TILE_B: u64 = 0x4BF1;

/// FNV-1a 64 continued from `h`.
pub fn fold(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(PRIME);
    }
    h
}

/// FNV-1a 64 of `bytes` from the basis.
pub fn fnv(bytes: &[u8]) -> u64 {
    fold(BASIS, bytes)
}

/// A kind byte the buffer accepts (R9).
pub fn kind_ok(k: u8) -> bool {
    (1..=10).contains(&k)
}

fn rec_kind(r: &[u8]) -> u8 {
    r[48]
}
fn rec_flags(r: &[u8]) -> u8 {
    r[50]
}
fn rec_tag(r: &[u8]) -> u32 {
    u32::from_le_bytes([r[44], r[45], r[46], r[47]])
}

/// `$draw_tagged(src, n)`: records with tag != 0 and a kind in 1..10 (a bad kind is ignored).
pub fn tagged(src: &[u8], n: usize) -> u32 {
    (0..n).filter(|&i| rec_tag(&src[i * RECORD..]) != 0 && kind_ok(rec_kind(&src[i * RECORD..]))).count() as u32
}

/// One row of `DRAWTAB` (R3).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Row {
    pub tile: u64,
    pub first: u32,
    pub count: u32,
    pub layer: u8,
    pub screen: u8,
    pub kind: u8,
    pub pinned: u8,
    pub coarse: u8,
}

impl Row {
    /// The 24 bytes, little-endian, pad zero.
    pub fn to_bytes(&self) -> [u8; ROW_BYTES] {
        let mut b = [0u8; ROW_BYTES];
        b[0..8].copy_from_slice(&self.tile.to_le_bytes());
        b[8..12].copy_from_slice(&self.first.to_le_bytes());
        b[12..16].copy_from_slice(&self.count.to_le_bytes());
        b[16] = self.layer;
        b[17] = self.screen;
        b[18] = self.kind;
        b[19] = self.pinned;
        b[20] = self.coarse;
        b
    }
}

/// One tile's source for a copy build: its id, its coarse bit and its native records (a multiple of 52 bytes).
#[derive(Clone, Copy)]
pub struct TileIn<'a> {
    pub tile: u64,
    pub coarse: bool,
    pub marks: &'a [u8],
}

/// A snapshot of the buffer after `$draw_end`: what a gate reads.
#[derive(Clone, Debug)]
pub struct Built {
    /// The export's return value.
    pub ret: i32,
    pub count: u32,
    /// `DRAWBUF[0, count*52)`.
    pub bytes: Vec<u8>,
    pub rows: Vec<Row>,
    pub dropped: u32,
    pub skipped: u32,
    pub zeroed: u32,
    pub refusals: u32,
    /// R5, folded by hand.
    pub digest: u64,
    /// `Frame::digest` of the hand-assembled batches.
    pub frame_digest: u64,
}

/// The draw buffer and its state (R11), one instance.
pub struct Draw {
    buf: Vec<u8>,
    rows: Vec<Row>,
    count: u32,
    taken: i64,
    t: i64,
    cap: i64,
    dropped: u32,
    skipped: u32,
    zeroed: u32,
    refusals: u32,
}

impl Default for Draw {
    fn default() -> Self {
        Draw::new()
    }
}

impl Draw {
    /// A fresh instance: cap 65536, every counter 0, nothing built.
    pub fn new() -> Draw {
        Draw { buf: Vec::new(), rows: Vec::new(), count: 0, taken: 0, t: 0, cap: BUF_RECORDS as i64, dropped: 0, skipped: 0, zeroed: 0, refusals: 0 }
    }

    /// `draw_set_cap(n)` (R8): 1 <= n <= 65536 stores it and returns 1; anything else bumps `draw_refusals` and returns 0.
    pub fn set_cap(&mut self, n: i32) -> i32 {
        if (1..=BUF_RECORDS as i32).contains(&n) {
            self.cap = n as i64;
            1
        } else {
            self.refusals += 1;
            0
        }
    }

    pub fn cap(&self) -> i32 {
        self.cap as i32
    }
    pub fn count(&self) -> u32 {
        self.count
    }
    pub fn rows(&self) -> &[Row] {
        &self.rows
    }
    pub fn dropped(&self) -> u32 {
        self.dropped
    }
    pub fn skipped(&self) -> u32 {
        self.skipped
    }
    pub fn zeroed(&self) -> u32 {
        self.zeroed
    }
    pub fn refusals(&self) -> u32 {
        self.refusals
    }
    /// `DRAWBUF[0, count*52)`.
    pub fn bytes(&self) -> &[u8] {
        &self.buf
    }
    /// `DRAWTAB[0, rows*24)`.
    pub fn rows_bytes(&self) -> Vec<u8> {
        self.rows.iter().flat_map(|r| r.to_bytes()).collect()
    }

    /// `$draw_begin(t_total)`: zero the count, rows, taken, dropped, skipped, zeroed; T = `t_total`; the cap and
    /// `draw_refusals` stay.
    pub fn begin(&mut self, t_total: u32) {
        self.buf.clear();
        self.rows.clear();
        self.count = 0;
        self.taken = 0;
        self.t = t_total as i64;
        self.dropped = 0;
        self.skipped = 0;
        self.zeroed = 0;
    }

    /// `$draw_admit(tag, kind)` (R8, R9): true iff the record is to be written. Order as the contract states: a bad kind is
    /// skipped (counted, nothing else changes); the cap test uses T as it stood BEFORE this record (tagged: `taken < cap`;
    /// untagged: `taken + T < cap`); a tagged record then decrements T; admitted: `taken += 1`; else `dropped += 1`.
    pub fn admit(&mut self, tag: u32, kind: u8) -> bool {
        if !kind_ok(kind) {
            self.skipped += 1;
            return false;
        }
        let is_tagged = tag != 0;
        let ok = if is_tagged { self.taken < self.cap } else { self.taken + self.t < self.cap };
        if is_tagged {
            self.t -= 1;
        }
        if ok {
            self.taken += 1;
        } else {
            self.dropped += 1;
        }
        ok
    }

    /// `$draw_tile(src, n, tile, coarse)`: the first `n` records of `src`, selected by [`Draw::admit`] in source order,
    /// grouped by (kind ascending, pinned 0 then 1) into rows; pinned = the tile is coarse and the record's flags bit 0 is
    /// set; within a row source order is kept; a row exists only if its count is above 0. The tile's rows start at the
    /// current count.
    pub fn tile(&mut self, src: &[u8], n: usize, tile: u64, coarse: bool) {
        assert!(src.len() >= n * RECORD, "tile source shorter than n records");
        let mut kept: Vec<(usize, u8, bool)> = Vec::new();
        for i in 0..n {
            let r = &src[i * RECORD..(i + 1) * RECORD];
            if self.admit(rec_tag(r), rec_kind(r)) {
                kept.push((i, rec_kind(r), coarse && rec_flags(r) & 1 == 1));
            }
        }
        let mut cursor = self.count;
        for kind in 1..=10u8 {
            for pinned in [false, true] {
                let idx: Vec<usize> = kept.iter().filter(|k| k.1 == kind && k.2 == pinned).map(|k| k.0).collect();
                if idx.is_empty() {
                    continue;
                }
                self.rows.push(Row {
                    tile,
                    first: cursor,
                    count: idx.len() as u32,
                    layer: 0,
                    screen: 0,
                    kind,
                    pinned: pinned as u8,
                    coarse: if pinned { 0 } else { coarse as u8 },
                });
                for i in &idx {
                    self.buf.extend_from_slice(&src[i * RECORD..(i + 1) * RECORD]);
                }
                cursor += idx.len() as u32;
            }
        }
        self.count = cursor;
    }

    /// `$draw_put`: one record from f64 fields, demoted to f32, each tested after demotion with `x - x != 0` (R10): a
    /// non-finite field is stored as 0.0 and bumps `draw_zeroed`. Returns false and writes nothing if the buffer is full
    /// (unreachable behind `admit`). A direct writer calls [`Draw::admit`] first and [`Draw::row`] after.
    #[allow(clippy::too_many_arguments)]
    pub fn put(&mut self, kind: u8, pos: [f64; 3], size: [f64; 3], aux: [f64; 3], angle: f64, rgba: [u8; 4], tag: u32, detail: u8, flags: u8, variant: u8) -> bool {
        if self.count >= BUF_RECORDS {
            return false;
        }
        for v in pos.iter().chain(&size).chain(&aux).chain(std::iter::once(&angle)) {
            let mut x = *v as f32;
            if x - x != 0.0 {
                x = 0.0;
                self.zeroed += 1;
            }
            self.buf.extend_from_slice(&x.to_le_bytes());
        }
        self.buf.extend_from_slice(&rgba);
        self.buf.extend_from_slice(&tag.to_le_bytes());
        self.buf.extend_from_slice(&[kind, detail, flags, variant]);
        self.count += 1;
        true
    }

    /// `$draw_row`: append a row (layer 0, screen 0).
    pub fn row(&mut self, tile: u64, kind: u8, pinned: u8, coarse: u8, first: u32, count: u32) {
        self.rows.push(Row { tile, first, count, layer: 0, screen: 0, kind, pinned, coarse });
    }

    /// `$draw_end`: the rows are fixed (the 64-row bound is a derived one and unreachable).
    pub fn end(&mut self) {
        assert!(self.rows.len() <= ROWS_MAX, "more than 64 rows");
        assert_eq!(self.buf.len(), self.count as usize * RECORD);
    }

    /// A copy build of the given tiles in slot order: `begin(sum of tagged)`, `tile` each, `end`. The cap stays as set.
    pub fn build(&mut self, tiles: &[TileIn]) -> Built {
        let t_total: u32 = tiles.iter().map(|t| tagged(t.marks, t.marks.len() / RECORD)).sum();
        self.begin(t_total);
        for t in tiles {
            self.tile(t.marks, t.marks.len() / RECORD, t.tile, t.coarse);
        }
        self.end();
        self.built(self.count as i32)
    }

    /// R5 folded by hand: per row, tile (8 LE), kind (1), count (4 LE), then the row's `count*52` bytes.
    pub fn digest(&self) -> u64 {
        let mut h = BASIS;
        for r in &self.rows {
            h = fold(h, &r.tile.to_le_bytes());
            h = fold(h, &[r.kind]);
            h = fold(h, &r.count.to_le_bytes());
            let a = r.first as usize * RECORD;
            h = fold(h, &self.buf[a..a + r.count as usize * RECORD]);
        }
        h
    }

    /// One `holon_draw::Batch` per row, in table order (R6).
    pub fn batches(&self) -> Vec<Batch> {
        self.rows
            .iter()
            .map(|r| {
                let kind: Kind = KINDS[r.kind as usize - 1];
                assert_eq!(kind as u8, r.kind);
                let a = r.first as usize * RECORD;
                Batch {
                    tile: r.tile,
                    offset: [0.0; 3],
                    kind,
                    count: r.count,
                    bytes: self.buf[a..a + r.count as usize * RECORD].to_vec(),
                    screen: false,
                    params: PARAMS_NEUTRAL,
                    coarse: r.coarse == 1,
                }
            })
            .collect()
    }

    /// `Frame::digest` of the hand-assembled batches (R6).
    pub fn frame_digest(&self) -> u64 {
        Frame { batches: self.batches(), ..Frame::default() }.digest()
    }

    /// Snapshot with the given export return value.
    pub fn built(&self, ret: i32) -> Built {
        Built {
            ret,
            count: self.count,
            bytes: self.buf.clone(),
            rows: self.rows.clone(),
            dropped: self.dropped,
            skipped: self.skipped,
            zeroed: self.zeroed,
            refusals: self.refusals,
            digest: self.digest(),
            frame_digest: self.frame_digest(),
        }
    }

    /// The referee of `draw_test_put(kind, tile, px, py, pz, sx, sy, sz, ax, ay, az, angle) -> i32`: its own build; one
    /// record through `put` (fields pos, size, aux, angle; rgba 255; tag, detail, flags, variant 0), one row (tile, kind,
    /// pinned 0, coarse 0, first 0, count 1); returns 1. A kind outside 1..10 returns 0 with count 0 and rows 0 (its
    /// `begin` has run). It does not call `admit`.
    #[allow(clippy::too_many_arguments)]
    pub fn test_put(&mut self, kind: i32, tile: u64, px: f64, py: f64, pz: f64, sx: f64, sy: f64, sz: f64, ax: f64, ay: f64, az: f64, angle: f64) -> i32 {
        self.begin(0);
        if !(1..=10).contains(&kind) {
            self.end();
            return 0;
        }
        let k = kind as u8;
        let wrote = self.put(k, [px, py, pz], [sx, sy, sz], [ax, ay, az], angle, [255; 4], 0, 0, 0, 0);
        assert!(wrote);
        self.row(tile, k, 0, 0, 0, 1);
        self.end();
        1
    }

    /// The referee of `draw_test_two_tiles(src0, n0, src1, n1) -> i32`; `read(addr, nbytes)` supplies the bytes of the
    /// gate's memory at `[addr, addr + nbytes)` (called only for a source with n > 0 that passes the checks). Returns -1 on
    /// a refusal (count and rows set to 0 first, nothing else touched), else the build's `count`.
    pub fn test_two_tiles(&mut self, src0: i32, n0: i32, src1: i32, n1: i32, read: &dyn Fn(u32, usize) -> Vec<u8>) -> i32 {
        if two_tiles_refused(src0, n0, src1, n1) {
            self.count = 0;
            self.rows.clear();
            self.buf.clear();
            return -1;
        }
        let b0 = if n0 > 0 { read(src0 as u32, n0 as usize * RECORD) } else { Vec::new() };
        let b1 = if n1 > 0 { read(src1 as u32, n1 as usize * RECORD) } else { Vec::new() };
        let t_total = tagged(&b0, n0 as usize) + tagged(&b1, n1 as usize);
        self.begin(t_total);
        self.tile(&b0, n0 as usize, TILE_A, false);
        self.tile(&b1, n1 as usize, TILE_B, false);
        self.end();
        self.count as i32
    }
}

/// The refusal rule of `draw_test_two_tiles` (section 2), in 64 bits with `src` read as unsigned and `n` as signed: any
/// negative `n`; or, for a source with `n > 0`, `src + 52 n > 0x2260000`, or (`src < 0x2250800` and `src + 52 n > 0x1F10000`).
pub fn two_tiles_refused(src0: i32, n0: i32, src1: i32, n1: i32) -> bool {
    if n0 < 0 || n1 < 0 {
        return true;
    }
    for (s, n) in [(src0, n0), (src1, n1)] {
        if n > 0 {
            let src = s as u32 as i64;
            let end = src + RECORD as i64 * n as i64;
            if end > MEM_END as i64 || (src < GUARD_END as i64 && end > DRAWBUF as i64) {
                return true;
            }
        }
    }
    false
}

/// `Instance::pack_as` of the values `draw_test_put` stores for a finite call (rgba 255, tag, detail, flags, variant 0):
/// DG9 (i). `kind` must be 1..10.
pub fn pack_put_ref(kind: u8, pos: [f64; 3], size: [f64; 3], aux: [f64; 3], angle: f64) -> Vec<u8> {
    let f = |a: [f64; 3]| [a[0] as f32, a[1] as f32, a[2] as f32];
    let mut ins = Instance::new(KINDS[kind as usize - 1], f(pos), f(size));
    ins.aux = f(aux);
    ins.angle = angle as f32;
    let mut out = Vec::with_capacity(RECORD);
    ins.pack_as(&mut out, false);
    out
}

/// A source record for tests and scripts: pos[0] = `seed`, rgba 255, the given tag and kind, flags and the rest 0.
pub fn make_record(seed: f32, kind: u8, tag: u32, flags: u8) -> [u8; RECORD] {
    let mut r = [0u8; RECORD];
    r[0..4].copy_from_slice(&seed.to_le_bytes());
    r[40..44].copy_from_slice(&[255; 4]);
    r[44..48].copy_from_slice(&tag.to_le_bytes());
    r[48] = kind;
    r[50] = flags;
    r
}

/// The contract's worked example (R8): records 1-5 untagged kind 5 and record 6 of kind 13 (tile 0x4BF0), record 7 tagged
/// kind 7 and record 8 untagged kind 5 (tile 0x4BF1). Returns the 8 records as two byte strings.
pub fn worked_sources() -> (Vec<u8>, Vec<u8>) {
    let mut s0 = Vec::new();
    for i in 1..=5 {
        s0.extend_from_slice(&make_record(i as f32, 5, 0, 0));
    }
    s0.extend_from_slice(&make_record(6.0, 13, 0, 0));
    let mut s1 = Vec::new();
    s1.extend_from_slice(&make_record(7.0, 7, 1, 0));
    s1.extend_from_slice(&make_record(8.0, 5, 0, 0));
    (s0, s1)
}

/// The worked example run at cap 4 on a fresh instance.
pub fn worked_example() -> (Draw, Built) {
    let (s0, s1) = worked_sources();
    let mut d = Draw::new();
    assert_eq!(d.set_cap(4), 1);
    let b = d.build(&[TileIn { tile: TILE_A, coarse: false, marks: &s0 }, TileIn { tile: TILE_B, coarse: false, marks: &s1 }]);
    (d, b)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn worked_example_cap4() {
        let (d, b) = worked_example();
        assert_eq!(b.count, 4);
        assert_eq!(b.rows.len(), 2);
        assert_eq!(b.dropped, 3);
        assert_eq!(b.skipped, 1);
        assert_eq!(b.rows[0], Row { tile: TILE_A, first: 0, count: 3, layer: 0, screen: 0, kind: 5, pinned: 0, coarse: 0 });
        assert_eq!(b.rows[1], Row { tile: TILE_B, first: 3, count: 1, layer: 0, screen: 0, kind: 7, pinned: 0, coarse: 0 });
        // records 1, 2, 3 then the tagged record 7
        let seeds: Vec<f32> = (0..4).map(|i| f32::from_le_bytes(b.bytes[i * RECORD..i * RECORD + 4].try_into().unwrap())).collect();
        assert_eq!(seeds, vec![1.0, 2.0, 3.0, 7.0]);
        assert_eq!(b.digest, b.frame_digest);
        assert_eq!(d.cap(), 4);
        assert_eq!(b.refusals, 0);
    }

    #[test]
    fn zero_batch_digest_is_the_basis() {
        let mut d = Draw::new();
        d.begin(0);
        d.end();
        assert_eq!(d.digest(), 0xcbf2_9ce4_8422_2325);
        assert_eq!(d.frame_digest(), 0xcbf2_9ce4_8422_2325);
        assert_eq!(Frame::default().digest(), BASIS);
        let b = d.built(0);
        assert_eq!((b.count, b.rows.len()), (0, 0));
    }

    #[test]
    fn digest_equals_frame_digest_with_the_split() {
        // a coarse tile: kind 7 records, two pinned (flags bit 0), kind 4 coarse flags 2; a fine tile with a pinned flag
        let mut c = Vec::new();
        c.extend_from_slice(&make_record(1.0, 7, 0, 0));
        c.extend_from_slice(&make_record(2.0, 7, 5, 1));
        c.extend_from_slice(&make_record(3.0, 4, 0, 2));
        c.extend_from_slice(&make_record(4.0, 7, 0, 3));
        let mut f = Vec::new();
        f.extend_from_slice(&make_record(5.0, 7, 9, 1));
        f.extend_from_slice(&make_record(6.0, 1, 0, 0));
        let mut d = Draw::new();
        let b = d.build(&[TileIn { tile: TILE_S2, coarse: true, marks: &c }, TileIn { tile: TILE_S1, coarse: false, marks: &f }]);
        let shape: Vec<(u64, u8, u8, u8, u32, u32)> = b.rows.iter().map(|r| (r.tile, r.kind, r.pinned, r.coarse, r.first, r.count)).collect();
        assert_eq!(shape, vec![(TILE_S2, 4, 0, 1, 0, 1), (TILE_S2, 7, 0, 1, 1, 1), (TILE_S2, 7, 1, 0, 2, 2), (TILE_S1, 1, 0, 0, 4, 1), (TILE_S1, 7, 0, 0, 5, 1)]);
        assert_eq!(b.count, 6);
        assert_eq!(b.digest, b.frame_digest);
        // stable inside the pinned row: records 2.0 then 4.0
        let seed = |i: usize| f32::from_le_bytes(b.bytes[i * RECORD..i * RECORD + 4].try_into().unwrap());
        assert_eq!((seed(2), seed(3)), (2.0, 4.0));
        let rb = d.rows_bytes();
        assert_eq!(rb.len(), 5 * ROW_BYTES);
        assert_eq!(&rb[0..8], &TILE_S2.to_le_bytes());
        assert_eq!(rb[20], 1);
        assert_eq!(&rb[21..24], &[0, 0, 0]);
    }

    #[test]
    fn refusal_path() {
        let (mut d, _) = worked_example();
        assert_eq!((d.set_cap(0), d.set_cap(65537), d.set_cap(-1)), (0, 0, 0));
        assert_eq!(d.refusals(), 3);
        assert_eq!(d.cap(), 4);
        assert_eq!(d.set_cap(65536), 1);
        // a refused two-tile call empties the frame and touches nothing else
        let (dr, sk, ze, rf, cap) = (d.dropped(), d.skipped(), d.zeroed(), d.refusals(), d.cap());
        let none = |_: u32, _: usize| -> Vec<u8> { panic!("no read on a refusal") };
        assert_eq!(d.test_two_tiles(DRAWBUF as i32, 10, MARKS3 as i32, 0, &none), -1);
        assert_eq!((d.count(), d.rows().len()), (0, 0));
        assert_eq!((d.dropped(), d.skipped(), d.zeroed(), d.refusals(), d.cap()), (dr, sk, ze, rf, cap));
        assert_eq!(d.test_two_tiles(MARKS3 as i32, -1, MARKS3 as i32, 0, &none), -1);
        assert_eq!(d.test_two_tiles(0x8000_0000u32 as i32, 1, MARKS3 as i32, 0, &none), -1);
        // the rule's edges: n = 0 always accepted; just inside and just over the end of memory
        assert!(!two_tiles_refused(DRAWBUF as i32, 0, 0x2250000, 0));
        assert!(!two_tiles_refused(MEM_END as i32 - 52, 1, MARKS3 as i32, 0));
        assert!(two_tiles_refused(MEM_END as i32 - 51, 1, MARKS3 as i32, 0));
        assert!(!two_tiles_refused(GUARD_END as i32, 1, MARKS3 as i32, 0));
        assert!(two_tiles_refused(GUARD_END as i32 - 1, 1, MARKS3 as i32, 0));
        // below the region and ending exactly at DRAWBUF is accepted, one byte more is not
        assert!(!two_tiles_refused(DRAWBUF as i32 - 52, 1, MARKS3 as i32, 0));
        assert!(two_tiles_refused(DRAWBUF as i32 - 51, 1, MARKS3 as i32, 0));
    }

    #[test]
    fn full_buffer_boundary() {
        let mut src = Vec::new();
        for i in 0..70000u32 {
            src.extend_from_slice(&make_record(i as f32, 1, 0, 0));
        }
        let mem = src.clone();
        let read = move |a: u32, n: usize| -> Vec<u8> {
            let o = (a - MARKS3) as usize;
            mem[o..o + n].to_vec()
        };
        let mut d = Draw::new();
        assert_eq!(d.test_two_tiles(MARKS3 as i32, 70000, MARKS3 as i32, 0, &read), 65536);
        assert_eq!(d.dropped(), 4464);
        assert_eq!(d.rows().len(), 1);
        assert_eq!(d.rows()[0], Row { tile: TILE_A, first: 0, count: 65536, layer: 0, screen: 0, kind: 1, pinned: 0, coarse: 0 });
        assert_eq!(&d.bytes()[65535 * RECORD..], &src[65535 * RECORD..65536 * RECORD]);
        assert_eq!(d.digest(), d.frame_digest());
    }

    #[test]
    fn put_path() {
        let mut d = Draw::new();
        assert_eq!(d.test_put(7, 0x4BF0, 0.1, -2.5, 3.0, 1.0, 2.0, 3.0, 0.5, 0.25, 0.125, 0.7), 1);
        let want = pack_put_ref(7, [0.1, -2.5, 3.0], [1.0, 2.0, 3.0], [0.5, 0.25, 0.125], 0.7);
        assert_eq!(d.bytes(), &want[..]);
        assert_eq!((d.count(), d.zeroed(), d.rows().len()), (1, 0, 1));
        assert_eq!(d.digest(), d.frame_digest());
        // NaN in px, +inf in sy
        assert_eq!(d.test_put(5, 1, f64::NAN, 0.0, 0.0, 1.0, f64::INFINITY, 1.0, 0.0, 0.0, 0.0, 0.0), 1);
        assert_eq!(d.zeroed(), 2);
        assert_eq!(&d.bytes()[0..4], &0f32.to_le_bytes());
        assert_eq!(&d.bytes()[16..20], &0f32.to_le_bytes());
        // 1e300 demotes to +inf: zeroed, tested after demotion
        assert_eq!(d.test_put(5, 1, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1e300, 0.0, 0.0, 0.0), 1);
        assert_eq!((d.zeroed(), d.refusals()), (1, 0));
        // f32 underflow is finite, not zeroed
        assert_eq!(d.test_put(5, 1, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.0, 1e-50, 0.0, 0.0), 1);
        assert_eq!(d.zeroed(), 0);
        // bad kinds
        for k in [0, 11, -1, 13] {
            assert_eq!(d.test_put(k, 1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0), 0);
            assert_eq!((d.count(), d.rows().len()), (0, 0));
        }
    }

    #[test]
    fn tagged_protected_by_the_cap_test() {
        // cap 3, three untagged then a tagged: T = 1 holds a place for the tagged record
        let mut s = Vec::new();
        for i in 0..4u8 {
            s.extend_from_slice(&make_record(i as f32, 5, 0, 0));
        }
        s.extend_from_slice(&make_record(9.0, 7, 4, 0));
        let mut d = Draw::new();
        d.set_cap(3);
        let b = d.build(&[TileIn { tile: TILE_S1, coarse: false, marks: &s }]);
        assert_eq!(b.count, 3);
        assert_eq!(b.dropped, 2);
        assert_eq!(b.rows.iter().map(|r| (r.kind, r.count)).collect::<Vec<_>>(), vec![(5, 2), (7, 1)]);
    }
}

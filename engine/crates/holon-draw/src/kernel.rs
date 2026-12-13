//! Marks written by the kernel, read as they stand.
//!
//! The kernel is the hand-written WebAssembly module `engine/kernel/kernel.wasm` (its text is
//! `engine/kernel/src/*.wat`; no imports, a fixed memory). Every frame it writes its picture
//! of itself into its own memory as a list of 52-byte records: in the S0 layout the region
//! `MARKS` at `0x12000`, up to 1024 records, with `mark_count` the i32 at offset 56 of the
//! header. The record is the kernel's own, and it is exactly the record
//! [`Instance::pack_as`] writes (`engine/kernel/SPEC.md` section 7): `pos`, `size`, `aux`
//! (9 f32), `angle` (f32), `rgba` (4 u8), `tag` (u32), then the bytes `kind`, `detail`,
//! `flags` (`pin | coarse << 1`) and `variant`, all little-endian.
//!
//! So the kernel's bytes are drawn with no repacking. [`decode`] is the exact inverse of
//! [`Instance::pack_as`]: it reads the records into instances and their coarse flags, and
//! refuses bytes that are not records. [`tile`] makes a [`Tile`] of those instances,
//! [`KernelTile::pack`] writes them back byte for byte, and [`batches`] cuts the kernel's
//! bytes, untouched, into the draw calls a backend makes: one batch per run of one kind.

use crate::{Batch, Bind, Instance, Kind, Tile, INSTANCE_BYTES, KINDS};

/// Why bytes are not a list of kernel records. Each variant names the record by its index.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MarkError {
    /// The length is not a whole number of 52-byte records.
    Length { len: usize },
    /// The kind byte (offset 48) is outside 1 to 12.
    Kind { index: usize, byte: u8 },
    /// The flags byte (offset 50) sets a bit above bit 1.
    Flags { index: usize, byte: u8 },
    /// A float field is NaN or infinite. `field` is its f32 slot: 0..=2 `pos`, 3..=5 `size`,
    /// 6..=8 `aux`, 9 `angle`.
    NotFinite { index: usize, field: usize },
}

impl std::fmt::Display for MarkError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match *self {
            MarkError::Length { len } => write!(f, "{len} bytes is not a whole number of {INSTANCE_BYTES}-byte records"),
            MarkError::Kind { index, byte } => write!(f, "record {index}: kind byte {byte} is outside 1 to 12"),
            MarkError::Flags { index, byte } => write!(f, "record {index}: flags byte {byte:#04x} sets a bit above bit 1"),
            MarkError::NotFinite { index, field } => write!(f, "record {index}: float {field} is not finite"),
        }
    }
}

impl std::error::Error for MarkError {}

fn f32_at(r: &[u8], k: usize) -> f32 {
    f32::from_le_bytes([r[4 * k], r[4 * k + 1], r[4 * k + 2], r[4 * k + 3]])
}

/// Reads kernel records into instances, each with its coarse flag (bit 1 of the flags byte;
/// bit 0 is the pin). The exact inverse of [`Instance::pack_as`]: packing the result gives
/// back the same bytes. The bind of every instance is [`Bind::None`]; a record carries none.
pub fn decode(bytes: &[u8]) -> Result<Vec<(Instance, bool)>, MarkError> {
    if bytes.len() % INSTANCE_BYTES != 0 {
        return Err(MarkError::Length { len: bytes.len() });
    }
    let mut out = Vec::with_capacity(bytes.len() / INSTANCE_BYTES);
    for (index, r) in bytes.chunks_exact(INSTANCE_BYTES).enumerate() {
        let kb = r[48];
        let kind = match kb {
            1..=12 => KINDS[kb as usize - 1],
            _ => return Err(MarkError::Kind { index, byte: kb }),
        };
        let flags = r[50];
        if flags & !0b11 != 0 {
            return Err(MarkError::Flags { index, byte: flags });
        }
        let mut v = [0.0f32; 10];
        for (k, slot) in v.iter_mut().enumerate() {
            *slot = f32_at(r, k);
            if !slot.is_finite() {
                return Err(MarkError::NotFinite { index, field: k });
            }
        }
        let ins = Instance {
            kind,
            pos: [v[0], v[1], v[2]],
            size: [v[3], v[4], v[5]],
            aux: [v[6], v[7], v[8]],
            angle: v[9],
            rgba: [r[40], r[41], r[42], r[43]],
            tag: u32::from_le_bytes([r[44], r[45], r[46], r[47]]),
            detail: r[49],
            pin: flags & 1 != 0,
            variant: r[51],
            bind: Bind::None,
        };
        out.push((ins, flags & 2 != 0));
    }
    Ok(out)
}

/// Writes instances and their coarse flags as records, in order: [`Instance::pack_as`] for
/// each. `pack(&decode(b)?) == b` for every `b` that [`decode`] accepts.
pub fn pack(marks: &[(Instance, bool)]) -> Vec<u8> {
    let mut out = Vec::with_capacity(marks.len() * INSTANCE_BYTES);
    for (m, coarse) in marks {
        m.pack_as(&mut out, *coarse);
    }
    out
}

/// A tile made from a kernel's records, and the coarse flag the kernel wrote on each.
///
/// [`Tile`] carries instances and no coarse flag, because a [`crate::Scene`] sets that flag
/// from its own allocator. The kernel sets it itself (a coarse bin, a coarse holon), so it is
/// kept here beside the tile, one flag per mark, in the tile's order.
#[derive(Clone, Debug, PartialEq)]
pub struct KernelTile {
    pub tile: Tile,
    pub coarse: Vec<bool>,
}

impl KernelTile {
    /// The tile's marks as records, with the kernel's coarse flags: the kernel's bytes.
    pub fn pack(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.tile.marks.len() * INSTANCE_BYTES);
        for (m, &c) in self.tile.marks.iter().zip(&self.coarse) {
            m.pack_as(&mut out, c);
        }
        out
    }
}

/// A world tile whose marks are the kernel's records as they stand. The caller gives the
/// tile's id, origin, version, layer and settings; the marks come from the bytes.
pub fn tile(bytes: &[u8], id: u64, origin: [f64; 3], version: u64, layer: u8, params: [f32; 32]) -> Result<KernelTile, MarkError> {
    let (marks, coarse) = decode(bytes)?.into_iter().unzip();
    Ok(KernelTile { tile: Tile { id, origin, version, layer, screen: false, params, marks }, coarse })
}

/// The kernel's bytes, untouched, as the batches a backend draws: one batch for each run of
/// records of one kind, in the kernel's order. The bytes of the batches, end to end, are the
/// input. A batch is coarse when every record of it carries the coarse flag. The bytes are
/// checked by [`decode`] first.
pub fn batches(bytes: &[u8], tile: u64, offset: [f32; 3], params: [f32; 32]) -> Result<Vec<Batch>, MarkError> {
    let marks = decode(bytes)?;
    let mut out: Vec<Batch> = Vec::new();
    let mut start = 0usize;
    while start < marks.len() {
        let kind: Kind = marks[start].0.kind;
        let mut end = start + 1;
        while end < marks.len() && marks[end].0.kind == kind {
            end += 1;
        }
        out.push(Batch {
            tile,
            offset,
            kind,
            count: (end - start) as u32,
            bytes: bytes[start * INSTANCE_BYTES..end * INSTANCE_BYTES].to_vec(),
            screen: false,
            params,
            coarse: marks[start..end].iter().all(|m| m.1),
        });
        start = end;
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::PARAMS_NEUTRAL;

    /// One hand-made record of every kind, with every field set to something of its own.
    fn every_kind() -> Vec<(Instance, bool)> {
        KINDS
            .iter()
            .enumerate()
            .map(|(i, &kind)| {
                let f = i as f32;
                let ins = Instance {
                    kind,
                    pos: [f - 300.0, 0.5 * f, -1.25],
                    size: [1.0 + f, 2.0, f * 0.125],
                    aux: [f * 3.0, -f, 1e-30],
                    angle: 0.25 * f,
                    rgba: [255, i as u8 * 20, 7, 128 + i as u8],
                    tag: (i as u32) * 0x0101_0101,
                    detail: i as u8,
                    pin: i % 2 == 0,
                    variant: 0xc0 | i as u8,
                    bind: Bind::None,
                };
                (ins, i % 3 == 0)
            })
            .collect()
    }

    #[test]
    fn decode_inverts_pack_for_every_kind() {
        let marks = every_kind();
        let bytes = pack(&marks);
        assert_eq!(bytes.len(), 12 * INSTANCE_BYTES);
        let back = decode(&bytes).unwrap();
        assert_eq!(back, marks);
        assert_eq!(pack(&back), bytes);
    }

    #[test]
    fn a_tile_packs_to_the_kernels_bytes() {
        let bytes = pack(&every_kind());
        let t = tile(&bytes, 9, [1.0, 2.0, 3.0], 4, 5, PARAMS_NEUTRAL).unwrap();
        assert_eq!((t.tile.id, t.tile.origin, t.tile.version, t.tile.layer, t.tile.screen), (9, [1.0, 2.0, 3.0], 4, 5, false));
        assert_eq!(t.tile.marks.len(), 12);
        assert_eq!(t.pack(), bytes);
    }

    #[test]
    fn batches_are_the_bytes_cut_by_runs_of_kind() {
        let mut marks = every_kind();
        let q = marks[0];
        marks.insert(1, q);
        marks.push(marks[marks.len() - 1]);
        let bytes = pack(&marks);
        let b = batches(&bytes, 1, [0.0; 3], PARAMS_NEUTRAL).unwrap();
        assert_eq!(b.len(), 12);
        assert_eq!(b[0].count, 2);
        assert_eq!(b[11].count, 2);
        let joined: Vec<u8> = b.iter().flat_map(|x| x.bytes.iter().copied()).collect();
        assert_eq!(joined, bytes);
        assert!(b[0].coarse && !b[1].coarse);
    }

    #[test]
    fn empty_bytes_are_no_marks() {
        assert_eq!(decode(&[]).unwrap(), vec![]);
        assert!(batches(&[], 1, [0.0; 3], PARAMS_NEUTRAL).unwrap().is_empty());
    }

    #[test]
    fn a_length_off_the_record_is_refused() {
        let bytes = pack(&every_kind());
        assert_eq!(decode(&bytes[..51]), Err(MarkError::Length { len: 51 }));
        assert_eq!(decode(&bytes[..53]), Err(MarkError::Length { len: 53 }));
    }

    #[test]
    fn a_kind_outside_one_to_twelve_is_refused() {
        let mut bytes = pack(&every_kind());
        bytes[3 * INSTANCE_BYTES + 48] = 0;
        assert_eq!(decode(&bytes), Err(MarkError::Kind { index: 3, byte: 0 }));
        bytes[3 * INSTANCE_BYTES + 48] = 13;
        assert_eq!(decode(&bytes), Err(MarkError::Kind { index: 3, byte: 13 }));
    }

    #[test]
    fn a_flag_above_bit_one_is_refused() {
        let mut bytes = pack(&every_kind());
        bytes[5 * INSTANCE_BYTES + 50] |= 0b100;
        assert_eq!(decode(&bytes), Err(MarkError::Flags { index: 5, byte: bytes[5 * INSTANCE_BYTES + 50] }));
    }

    #[test]
    fn a_number_that_is_not_finite_is_refused() {
        for (field, bad) in [(0usize, f32::NAN), (4, f32::INFINITY), (9, f32::NEG_INFINITY)] {
            let mut bytes = pack(&every_kind());
            bytes[7 * INSTANCE_BYTES + 4 * field..7 * INSTANCE_BYTES + 4 * field + 4].copy_from_slice(&bad.to_le_bytes());
            assert_eq!(decode(&bytes), Err(MarkError::NotFinite { index: 7, field }));
            assert!(tile(&bytes, 1, [0.0; 3], 0, 0, PARAMS_NEUTRAL).is_err());
            assert!(batches(&bytes, 1, [0.0; 3], PARAMS_NEUTRAL).is_err());
        }
    }
}

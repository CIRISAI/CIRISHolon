//! The SPEC_A1 camera block (`engine/kernel/SPEC_A1.md` section 1), written in one place: the kernel referee's `AcuCam::block` and the
//! shipped wasm's `hl_acucam` both call [`write_block`], so the bytes cannot differ.

use holon_draw::{Camera, PARAM_FLOOR, PARAM_FLOOR_CASING};

/// Bytes of the camera block.
pub const CAM_BYTES: usize = 0x180;
/// Tile-table entries the block has room for.
pub const TILES_MAX: usize = 4;
/// The `eps_px` the Rust scene's own acuity uses (`Acuity { eps_px: 1.0 }` in `Ladder::passes`).
pub const EPS_PX: f64 = 1.0;

/// Everything the block holds, as plain numbers.
pub struct Fields<'a> {
    pub enable: i32,
    pub cull: i32,
    pub m: &'a [f64; 16],
    pub width: f64,
    pub height: f64,
    pub scale: f64,
    pub focus: [f64; 3],
    pub eps_px: f64,
    pub wnear: f64,
    pub margin_px: f64,
    /// (tile id, origin); `ntile` is `tiles.len()`, only the first [`TILES_MAX`] are written.
    pub tiles: &'a [(u64, [f64; 3])],
}

/// The 0x180 bytes the host writes at `ACUCAM`.
pub fn write_block(f: &Fields) -> [u8; CAM_BYTES] {
    let mut b = [0u8; CAM_BYTES];
    b[0..4].copy_from_slice(&f.enable.to_le_bytes());
    b[4..8].copy_from_slice(&(f.tiles.len() as i32).to_le_bytes());
    for (i, v) in f.m.iter().enumerate() {
        b[8 + 8 * i..16 + 8 * i].copy_from_slice(&v.to_le_bytes());
    }
    b[0x88..0x90].copy_from_slice(&f.width.to_le_bytes());
    b[0x90..0x98].copy_from_slice(&f.height.to_le_bytes());
    b[0x98..0xA0].copy_from_slice(&f.scale.to_le_bytes());
    for i in 0..3 {
        b[0xA0 + 8 * i..0xA8 + 8 * i].copy_from_slice(&f.focus[i].to_le_bytes());
    }
    b[0xB8..0xC0].copy_from_slice(&f.eps_px.to_le_bytes());
    b[0xC0..0xC8].copy_from_slice(&f.wnear.to_le_bytes());
    b[0xC8..0xCC].copy_from_slice(&f.cull.to_le_bytes());
    b[0xD0..0xD8].copy_from_slice(&f.margin_px.to_le_bytes());
    for (i, (id, o)) in f.tiles.iter().take(TILES_MAX).enumerate() {
        let at = 0x100 + 32 * i;
        b[at..at + 8].copy_from_slice(&id.to_le_bytes());
        for j in 0..3 {
            b[at + 8 + 8 * j..at + 16 + 8 * j].copy_from_slice(&o[j].to_le_bytes());
        }
    }
    b
}

/// The camera folded to the focus-relative form the GPU uses (`Camera::relative`, in f64): `focus` becomes zero, so a mark's world
/// position is the batch `offset` plus its `pos`.
pub fn folded(c: &Camera) -> Camera {
    let mut m = c.m;
    for r in 0..4 {
        m[4 * r + 3] = c.m[4 * r + 3] + c.m[4 * r] * c.focus[0] + c.m[4 * r + 1] * c.focus[1] + c.m[4 * r + 2] * c.focus[2];
    }
    Camera { m, width: c.width, height: c.height, scale: c.scale, focus: [0.0; 3] }
}

/// The block for a world pass: the folded camera, `eps_px = 1.0`, `wnear = w(focus) * 0.02` (an orbit camera's near plane),
/// `margin_px = H + 1.5` with `H` the largest FLOOR / FLOOR_CASING over the world batches, and the tile table of the world batches
/// (one entry per distinct tile id, origin = the batch offset). `cull` is 0 or 1.
pub fn pass_block(c: &Camera, batches: &[holon_draw::Batch], cull: i32) -> [u8; CAM_BYTES] {
    let fc = folded(c);
    let mut h = 0.0f64;
    let mut tiles: Vec<(u64, [f64; 3])> = Vec::new();
    for b in batches.iter().filter(|b| !b.screen) {
        h = h.max(b.params[PARAM_FLOOR_CASING] as f64).max(b.params[PARAM_FLOOR] as f64);
        if !tiles.iter().any(|t| t.0 == b.tile) {
            tiles.push((b.tile, [b.offset[0] as f64, b.offset[1] as f64, b.offset[2] as f64]));
        }
    }
    let wf = ((fc.m[12] * fc.focus[0] + fc.m[13] * fc.focus[1]) + fc.m[14] * fc.focus[2]) + fc.m[15];
    write_block(&Fields { enable: 1, cull, m: &fc.m, width: fc.width, height: fc.height, scale: fc.scale, focus: fc.focus, eps_px: EPS_PX, wnear: wf * 0.02, margin_px: h + 1.5, tiles: &tiles })
}

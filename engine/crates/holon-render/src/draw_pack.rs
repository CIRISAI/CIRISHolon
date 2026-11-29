//! Zero-copy `holon-draw` batch packer in WASM linear memory using the REAL
//! `holon_draw::{Instance, Kind, MATERIAL_MATTE}` types (zero JS per-atom loops,
//! zero hand-coded byte offsets, real stable holon `tag`s per INTERFACE.md L1).

use holon_draw::{Instance, Kind, MATERIAL_MATTE};
use crate::km_world::{KmWorld, GRID_N};
use crate::mw_water::{MwSim, ANG_TO_BOHR};

/// Tag namespaces (L1: every holon row has one stable tag; 0 = decoration).
pub const TAG_KM_WATER_BASE: u32 = 1; // 1 ..= 9216 (96×96 water columns)
pub const TAG_KM_ICE_BASE: u32 = 20_001; // 20001 ..= 29216 (floating ice slabs)
pub const TAG_MW_MOL_BASE: u32 = 40_001; // 40001 ..= 44096 (mW H2O molecules)

pub struct DrawBatch {
    pub kind: Kind,
    pub count: u32,
    pub bytes: Vec<u8>,
}

pub struct DrawPacker {
    pub batches: Vec<DrawBatch>,
    // Pre-allocated reusable buffers (zero per-frame heap allocation)
    b_water: Vec<u8>,
    b_ice: Vec<u8>,
    b_vapor: Vec<u8>,
    b_wire: Vec<u8>,
    b_mol: Vec<u8>,
}

impl DrawPacker {
    pub fn new() -> Self {
        Self {
            batches: Vec::with_capacity(4),
            b_water: Vec::with_capacity(GRID_N * GRID_N * 52),
            b_ice: Vec::with_capacity(GRID_N * GRID_N * 52),
            b_vapor: Vec::with_capacity(2048 * 52),
            b_wire: Vec::with_capacity(16 * 52),
            b_mol: Vec::with_capacity(12288 * 52),
        }
    }

    fn pack_wireframe(out: &mut Vec<u8>, x0: f32, x1: f32, y0: f32, y1: f32, z0: f32, z1: f32, rgba: [u8; 4], width: f32) -> u32 {
        out.clear();
        let pts = [
            [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
            [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
        ];
        const EDGES: [(usize, usize); 12] = [
            (0, 1), (2, 3), (4, 5), (6, 7),
            (0, 2), (1, 3), (4, 6), (5, 7),
            (0, 4), (1, 5), (2, 6), (3, 7),
        ];
        for &(i, j) in &EDGES {
            let mut inst = Instance::new(Kind::Line, pts[i], [width, 0.0, 0.0]);
            inst.aux = pts[j];
            inst.rgba = rgba;
            inst.tag = 0; // decoration
            inst.pack(out);
        }
        12
    }

    /// Pack the 1 km × 1 km × 1 km half-water / half-air cube into zero-copy `holon-draw` batches.
    pub fn pack_km(&mut self, w: &KmWorld) -> u32 {
        self.batches.clear();
        self.b_water.clear();
        self.b_ice.clear();
        self.b_vapor.clear();

        let cell_w = 10.0f32 / GRID_N as f32;
        let mut n_water = 0u32;
        let mut n_ice = 0u32;
        let mut n_vapor = 0u32;

        for iz in 0..GRID_N {
            let wy = -5.0f32 + (iz as f32 + 0.5) * cell_w;
            for ix in 0..GRID_N {
                let wx = -5.0f32 + (ix as f32 + 0.5) * cell_w;
                let k = iz * GRID_N + ix;
                let hm = w.h[k];
                let hz = (hm * 0.01).max(0.15) as f32;
                let ice = w.ice[k];
                let vap = w.vapor[k];

                let crest = ((hm - 500.0) * 0.45).clamp(-25.0, 45.0);
                let r = (20.0 + (vap / 90.0).min(1.0) * 55.0 + crest * 0.3).clamp(0.0, 255.0) as u8;
                let g = (112.0 + crest * 0.8 + ice * 35.0).clamp(0.0, 255.0) as u8;
                let b = (212.0 + crest).clamp(0.0, 255.0) as u8;

                let mut box_w = Instance::new(Kind::Box, [wx, wy, 0.0], [cell_w * 0.99, cell_w * 0.99, hz])
                    .tagged(TAG_KM_WATER_BASE + k as u32);
                box_w.rgba = [r, g, b, 232];
                box_w.pack(&mut self.b_water);
                n_water += 1;

                if ice > 0.03 {
                    // Buoyant crystal ice crust + visible depth growth into the water column
                    let ih = (0.10 + 0.55 * ice) as f32;
                    let mut box_i = Instance::new(Kind::Box, [wx, wy, (hz - ih * 0.65).max(0.0)], [cell_w * 1.02, cell_w * 1.02, ih])
                        .tagged(TAG_KM_ICE_BASE + k as u32);
                    box_i.rgba = [210, 240, 255, 250];
                    box_i.variant = MATERIAL_MATTE;
                    box_i.pack(&mut self.b_ice);
                    n_ice += 1;
                }

                if vap > 1.2 && (ix % 3 == 0) && (iz % 3 == 0) {
                    let cz = (hz as f64 + 0.9 + (vap * 0.035).min(3.8)).min(9.6) as f32;
                    let rad = (0.14 + vap * 0.0045).min(0.55) as f32;
                    let alpha = (45.0 + vap * 2.2).min(185.0) as u8;
                    let mut sph = Instance::new(Kind::Sphere, [wx, wy, cz], [rad, 0.0, 0.0]);
                    sph.rgba = [236, 245, 255, alpha];
                    sph.variant = MATERIAL_MATTE;
                    sph.pack(&mut self.b_vapor);
                    n_vapor += 1;
                }
            }
        }

        let n_wire = Self::pack_wireframe(&mut self.b_wire, -5.02, 5.02, -5.02, 5.02, 0.0, 10.0, [150, 210, 250, 145], 0.045);

        if n_water > 0 {
            self.batches.push(DrawBatch { kind: Kind::Box, count: n_water, bytes: std::mem::take(&mut self.b_water) });
        }
        if n_ice > 0 {
            self.batches.push(DrawBatch { kind: Kind::Box, count: n_ice, bytes: std::mem::take(&mut self.b_ice) });
        }
        if n_vapor > 0 {
            self.batches.push(DrawBatch { kind: Kind::Sphere, count: n_vapor, bytes: std::mem::take(&mut self.b_vapor) });
        }
        self.batches.push(DrawBatch { kind: Kind::Line, count: n_wire, bytes: std::mem::take(&mut self.b_wire) });
        self.batches.len() as u32
    }

    /// Reclaim batch buffers back into scratch slots before the next frame's pack (zero allocs!).
    pub fn reclaim(&mut self) {
        for b in self.batches.drain(..) {
            match b.kind {
                Kind::Box if self.b_water.capacity() < b.bytes.capacity() => self.b_water = b.bytes,
                Kind::Box => self.b_ice = b.bytes,
                Kind::Sphere if b.bytes.capacity() >= 4096 * 52 => self.b_mol = b.bytes,
                Kind::Sphere => self.b_vapor = b.bytes,
                Kind::Line => self.b_wire = b.bytes,
                _ => {}
            }
        }
    }

    /// Pack up to 4,096 mW H₂O molecules (12,288 lit 3D O + 2H spheres) + box wireframe in Rust!
    pub fn pack_mw(&mut self, mw: &MwSim, phase_code: u32) -> u32 {
        self.batches.clear();
        self.b_mol.clear();

        let box_bohr = (mw.box_ang * ANG_TO_BOHR).max(1.0);
        let half = 0.5 * box_bohr;
        let scale = 10.0 / box_bohr;
        let o_rgba: [u8; 4] = match phase_code {
            4 => [170, 232, 255, 255], // ICE_CRYSTAL
            3 => [110, 200, 255, 255], // SUPERCOOLED
            1 => [255, 185, 110, 255], // GAS / VAPOR
            _ => [55, 155, 245, 255],  // LIQUID
        };
        let r_o = (1.55 * scale).max(0.11) as f32;
        let r_h = r_o * 0.56;
        let mut n_sph = 0u32;

        for i in 0..mw.n {
            let ox = ((mw.x[i] * ANG_TO_BOHR - half) * scale) as f32;
            let oy = ((mw.y[i] * ANG_TO_BOHR - half) * scale) as f32;
            let oz = (mw.z[i] * ANG_TO_BOHR * scale) as f32;
            let tag = TAG_MW_MOL_BASE + i as u32;

            let mut sph_o = Instance::new(Kind::Sphere, [ox, oy, oz], [r_o, 0.0, 0.0]).tagged(tag);
            sph_o.rgba = o_rgba;
            sph_o.pack(&mut self.b_mol);
            n_sph += 1;

            // Tetrahedral 2 H atoms (0.957 Å, 104.5°) sharing the molecule's holon tag
            let ang = (i as f64 * 2.399_963_2) % (2.0 * std::f64::consts::PI);
            let dx = (1.43 * scale * ang.cos()) as f32;
            let dy = (1.43 * scale * ang.sin()) as f32;
            let dz = (1.11 * scale) as f32;

            let mut sph_h1 = Instance::new(Kind::Sphere, [ox + dx, oy + dy, oz + dz], [r_h, 0.0, 0.0]).tagged(tag);
            sph_h1.rgba = [242, 248, 255, 245];
            sph_h1.variant = MATERIAL_MATTE;
            sph_h1.pack(&mut self.b_mol);

            let mut sph_h2 = Instance::new(Kind::Sphere, [ox - dx, oy - dy, oz + dz], [r_h, 0.0, 0.0]).tagged(tag);
            sph_h2.rgba = [242, 248, 255, 245];
            sph_h2.variant = MATERIAL_MATTE;
            sph_h2.pack(&mut self.b_mol);
            n_sph += 2;
        }

        let n_wire = Self::pack_wireframe(&mut self.b_wire, -5.0, 5.0, -5.0, 5.0, 0.0, 10.0, [150, 210, 250, 120], 0.04);

        if n_sph > 0 {
            self.batches.push(DrawBatch { kind: Kind::Sphere, count: n_sph, bytes: std::mem::take(&mut self.b_mol) });
        }
        self.batches.push(DrawBatch { kind: Kind::Line, count: n_wire, bytes: std::mem::take(&mut self.b_wire) });
        self.batches.len() as u32
    }
}

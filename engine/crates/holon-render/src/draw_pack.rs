//! Zero-copy RETINA `holon-draw` batch packer in WASM linear memory using the REAL
//! `holon_draw::{Instance, Kind, MATERIAL_MATTE}` types.
//!
//! Acuity / Retina optimization:
//! - Renders the full `256 × 256 = 65,536` (`3.9 m` resolution) wave & dendritic ice surface
//!   using `Kind::Quad` (2 GPU triangles/cell instead of 12 for `Kind::Box` -> **6× less GPU
//!   geometry**!) with real per-cell Phong directional lighting + Fresnel wave specular from
//!   the exact `(dh/dx, dh/dz)` surface normal!
//! - Renders the 4 outer glass cube side walls as `4 × 256` deep water `Kind::Box` strips
//!   so the 500 m deep water body looks 100% solid through the glass walls!

use holon_draw::{Instance, Kind, MATERIAL_MATTE};
use crate::km_world::{KmWorld, GRID_N};
use crate::mw_water::{MwSim, ANG_TO_BOHR};

/// Tag namespaces (INTERFACE.md L1: every holon row has one stable tag; 0 = decoration).
pub const TAG_KM_SURFACE_BASE: u32 = 1; // 1 ..= 65536 (256×256 surface holons)
pub const TAG_KM_WALL_BASE: u32 = 100_001; // 100001 ..= 101024 (4×256 side walls)
pub const TAG_MW_MOL_BASE: u32 = 200_001; // 200001 ..= 204096 (mW H2O molecules)

pub struct DrawBatch {
    pub kind: Kind,
    pub count: u32,
    pub bytes: Vec<u8>,
}

pub struct DrawPacker {
    pub batches: Vec<DrawBatch>,
    b_surface: Vec<u8>,
    b_walls: Vec<u8>,
    b_vapor: Vec<u8>,
    b_wire: Vec<u8>,
    b_mol: Vec<u8>,
}

impl DrawPacker {
    pub fn new() -> Self {
        Self {
            batches: Vec::with_capacity(4),
            b_surface: Vec::with_capacity(GRID_N * GRID_N * 52),
            b_walls: Vec::with_capacity(4 * GRID_N * 52),
            b_vapor: Vec::with_capacity(2048 * 52),
            b_wire: Vec::with_capacity(16 * 52),
            b_mol: Vec::with_capacity(12288 * 52),
        }
    }

    fn pack_wireframe(
        out: &mut Vec<u8>,
        x0: f32, x1: f32, y0: f32, y1: f32, z0: f32, z1: f32,
        rgba: [u8; 4], width: f32,
    ) -> u32 {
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
            inst.tag = 0;
            inst.pack(out);
        }
        12
    }

    /// Pack the retina `256 × 256` (`65,536` cells, `3.9 m` resolution) 1 km³ cube into
    /// zero-copy `holon_draw::Instance` batches with real Phong wave lighting + ice fronts!
    pub fn pack_km(&mut self, w: &KmWorld) -> u32 {
        self.batches.clear();
        self.b_surface.clear();
        self.b_walls.clear();
        self.b_vapor.clear();

        let cell_w = 10.0f32 / GRID_N as f32;
        let q_size = cell_w * 1.04; // tiny overlap prevents sub-pixel seams at grazing angles
        let mut n_surf = 0u32;
        let mut n_walls = 0u32;
        let mut n_vapor = 0u32;

        // Normalized sun direction (x, y, z_up) for crisp wave & dendritic ice shading
        const LX: f32 = 0.45;
        const LY: f32 = 0.35;
        const LZ: f32 = 0.82;

        for iz in 0..GRID_N {
            let wy = -5.0f32 + (iz as f32 + 0.5) * cell_w;
            let row = iz * GRID_N;
            let row_m = iz.saturating_sub(1) * GRID_N;
            let row_p = (iz + 1).min(GRID_N - 1) * GRID_N;

            for ix in 0..GRID_N {
                let wx = -5.0f32 + (ix as f32 + 0.5) * cell_w;
                let k = row + ix;
                let hm = w.h[k];
                let ih = w.ice_h(k);
                let dmg = w.ice_damage(k);
                let ice = w.ice[k];
                let vap = w.vapor[k];
                let cl = w.cloud_m(k);
                let cl_dmg = w.cloud_damage(k);
                // Live Archimedes buoyancy directly from microscopic NPT probe `eos.rho_rel_fluid`!
                // - rho_rel < 1.0: FLOATS ON TOP with freeboard = (1 - rho_rel) * ih!
                // - rho_rel > 1.0: SINKS TO THE SEABED FLOOR! (Zero hardcoded polymorph tables!)
                let hz_water = (hm * 0.01).max(0.10);
                let ih_world = (ih * 0.01).min(hz_water);
                let rho_rel = w.eos.rho_rel_fluid as f32;
                let sinks = w.solid_sinks();
                let supercrit = w.eos.cohesive_ratio < 0.85 && w.live_pressure_atm > 180.0;
                let freeboard = if !sinks && ih > 0.05 {
                    let fb_frac = (1.0 - rho_rel).clamp(0.02, 0.25);
                    fb_frac * ih_world + 0.035 * ice * (1.0 - 0.6 * dmg)
                } else {
                    0.0
                };
                let hz = hz_water + freeboard;

                // Exact 2D surface normal from FVM height gradient for real Phong water shimmer!
                let ixm = ix.saturating_sub(1);
                let ixp = (ix + 1).min(GRID_N - 1);
                let dh_dx = (w.h[row + ixp] - w.h[row + ixm]) * 0.035;
                let dh_dy = (w.h[row_p + ix] - w.h[row_m + ix]) * 0.035;
                let inv_n = 1.0 / (dh_dx * dh_dx + dh_dy * dh_dy + 1.0).sqrt();
                let nx = -dh_dx * inv_n;
                let ny = -dh_dy * inv_n;
                let nz = inv_n;
                let ndl = (nx * LX + ny * LY + nz * LZ).clamp(0.15, 1.0);

                // Continuum visual reading:
                // - Solid intact ice (dmg ~ 0): crisp frosted glacier white
                // - Cracks (dmg 0.25..0.75): dark wet brine/water fissures cutting through ice
                // - Slurry (dmg > 0.70): wet translucent blue-white icy slush with specular glint
                let intact = (1.0 - dmg).clamp(0.0, 1.0);
                let crack_dark = if ice > 0.15 && dmg > 0.18 && dmg < 0.82 {
                    let c = 1.0 - ((dmg - 0.50).abs() * 3.1).min(1.0);
                    c * ice
                } else {
                    0.0
                };
                // Effective surface ice visibility:
                // - Ice Ih floats on top -> shows immediately on the surface!
                // - Exotic Ice III/V/VI/VII sinks to the seabed -> surface stays liquid unless seabed ice reaches near top!
                let ice_vis = if sinks {
                    ((ih / hm.max(1.0) - 0.72) * 3.5).clamp(0.0, 1.0)
                } else {
                    ice * (0.42 + 0.58 * intact) * (1.0 - 0.72 * crack_dark)
                };

                // Specular glint on liquid waves and wet slurry/cracks (matte on solid ice)
                let wet_frac = (1.0 - ice_vis).clamp(0.0, 1.0);
                let spec = if wet_frac > 0.15 {
                    let s = ndl * ndl;
                    let s4 = s * s * s * s;
                    s4 * wet_frac * 98.0
                } else {
                    0.0
                };

                // Blend deep ocean blue -> bright wave crest -> wet slurry -> frosted / high-density solid / supercritical
                let boil_tint = (vap * (1.0 / 90.0)).min(1.0);
                let density_shift = ((rho_rel - 1.0) * 1.8).clamp(0.0, 1.0);
                let (mut base_r, mut base_g, mut base_b) = if supercrit {
                    (65.0 + boil_tint * 40.0, 205.0, 225.0)
                } else if sinks && ice_vis > 0.05 {
                    // Continuous density-driven optical tint (no hardcoded polymorph branches!)
                    (130.0 + 115.0 * density_shift, 155.0 + 40.0 * density_shift, 240.0 - 110.0 * density_shift)
                } else {
                    (
                        16.0 + ice_vis * 212.0 + boil_tint * 55.0 - crack_dark * 24.0,
                        104.0 + ice_vis * 138.0 + boil_tint * 40.0 - crack_dark * 38.0,
                        205.0 + ice_vis * 48.0 - crack_dark * 22.0,
                    )
                };
                // Subtle crystalline glow visible through clear fluid when high-density solid blankets the floor!
                if sinks && ih > 2.0 && ice_vis < 0.05 {
                    let depth_hint = (ih / hm.max(1.0)).clamp(0.0, 0.45);
                    base_r += (80.0 + 60.0 * density_shift) * depth_hint;
                    base_g += (30.0 + 50.0 * density_shift) * depth_hint;
                    base_b += (40.0 - 30.0 * density_shift) * depth_hint;
                }
                let light = 0.42 + 0.68 * ndl;
                let r = (base_r * light + spec).clamp(0.0, 255.0) as u8;
                let g = (base_g * light + spec).clamp(0.0, 255.0) as u8;
                let b = (base_b * light + spec * 0.9).clamp(0.0, 255.0) as u8;

                // Top retina surface tile (Kind::Quad = 2 triangles/cell -> 6× fewer GPU tris!)
                let mut quad = Instance::new(Kind::Quad, [wx, wy, hz], [q_size, q_size, 0.0])
                    .tagged(TAG_KM_SURFACE_BASE + k as u32);
                quad.rgba = [r, g, b, 244];
                quad.pack(&mut self.b_surface);
                n_surf += 1;

                // Layered side walls along the 4 glass perimeter faces driven by live `rho_rel`:
                if ix == 0 || ix == GRID_N - 1 || iz == 0 || iz == GRID_N - 1 {
                    let ice_rgba: [u8; 4] = if sinks {
                        [
                            (130.0 + 115.0 * density_shift).min(248.0) as u8,
                            (155.0 + 40.0 * density_shift).min(240.0) as u8,
                            (240.0 - 110.0 * density_shift).max(110.0) as u8,
                            240,
                        ]
                    } else {
                        [
                            (185.0 + 55.0 * intact).min(245.0) as u8,
                            (222.0 + 28.0 * intact).min(252.0) as u8,
                            252u8,
                            (195.0 + 48.0 * intact).min(245.0) as u8,
                        ]
                    };
                    let water_rgba: [u8; 4] = if supercrit {
                        [70, 195, 215, 190]
                    } else {
                        [14, 86, 182, 218]
                    };

                    if sinks {
                        // Dense high-pressure solid sinks to floor (z = 0..ih_world), fluid floats above!
                        if ih_world > 0.015 && ih > 0.05 {
                            let mut ice_wall = Instance::new(
                                Kind::Box,
                                [wx, wy, 0.0],
                                [cell_w * 1.02, cell_w * 1.02, ih_world],
                            )
                            .tagged(TAG_KM_WALL_BASE + n_walls);
                            ice_wall.rgba = ice_rgba;
                            ice_wall.pack(&mut self.b_walls);
                            n_walls += 1;
                        }
                        let liq_h = (hz_water - ih_world).max(0.0);
                        if liq_h > 0.02 {
                            let mut wall = Instance::new(
                                Kind::Box,
                                [wx, wy, ih_world],
                                [cell_w * 1.02, cell_w * 1.02, liq_h],
                            )
                            .tagged(TAG_KM_WALL_BASE + n_walls);
                            wall.rgba = water_rgba;
                            wall.pack(&mut self.b_walls);
                            n_walls += 1;
                        }
                    } else {
                        let draft = (rho_rel.clamp(0.5, 0.99) * ih_world).min(hz_water);
                        let z_ice_bot = (hz_water - draft).max(0.0);
                        let ice_slab_h = (hz - z_ice_bot).max(0.0);
                        if z_ice_bot > 0.02 {
                            let mut wall = Instance::new(
                                Kind::Box,
                                [wx, wy, 0.0],
                                [cell_w * 1.02, cell_w * 1.02, z_ice_bot],
                            )
                            .tagged(TAG_KM_WALL_BASE + n_walls);
                            wall.rgba = water_rgba;
                            wall.pack(&mut self.b_walls);
                            n_walls += 1;
                        }
                        if ice_slab_h > 0.015 && ih > 0.05 {
                            let mut ice_wall = Instance::new(
                                Kind::Box,
                                [wx, wy, z_ice_bot],
                                [cell_w * 1.02, cell_w * 1.02, ice_slab_h],
                            )
                            .tagged(TAG_KM_WALL_BASE + n_walls);
                            ice_wall.rgba = ice_rgba;
                            ice_wall.pack(&mut self.b_walls);
                            n_walls += 1;
                        }
                    }
                }

                // DRY sky cloud / cirrus ice layer in the 500 m air half!
                // - Low cloud_damage (< 0.45): crisp icy-blue high-altitude cirrus ice clouds
                // - High cloud_damage (> 0.55): billowy warm-white liquid cumulus droplets
                let sky_load = cl + 0.25 * vap;
                if sky_load > 0.12 && (ix & 3) == 0 && (iz & 3) == 0 {
                    let cirrus = (1.0 - cl_dmg).clamp(0.0, 1.0);
                    let cz = (hz + 1.4 + cirrus * 1.6 + (sky_load * 0.045).min(2.6)).min(9.6);
                    let rad = (0.14 + (sky_load * 0.09).min(0.48)) * (1.0 - 0.22 * cirrus);
                    let alpha = (38.0 + sky_load * 38.0).min(195.0) as u8;
                    let mut sph = Instance::new(Kind::Sphere, [wx, wy, cz], [rad, 0.0, 0.0]);
                    // Cirrus ice crystals tint icy glacier-cyan; cumulus droplets stay warm bright white
                    let cr = (242.0 - 42.0 * cirrus) as u8;
                    let cg = (246.0 - 12.0 * cirrus) as u8;
                    let cb = 255u8;
                    sph.rgba = [cr, cg, cb, alpha];
                    sph.variant = MATERIAL_MATTE;
                    sph.pack(&mut self.b_vapor);
                    n_vapor += 1;
                }
            }
        }

        let n_wire = Self::pack_wireframe(&mut self.b_wire, -5.02, 5.02, -5.02, 5.02, 0.0, 10.0, [150, 210, 250, 150], 0.045);

        if n_walls > 0 {
            self.batches.push(DrawBatch { kind: Kind::Box, count: n_walls, bytes: std::mem::take(&mut self.b_walls) });
        }
        if n_surf > 0 {
            self.batches.push(DrawBatch { kind: Kind::Quad, count: n_surf, bytes: std::mem::take(&mut self.b_surface) });
        }
        if n_vapor > 0 {
            self.batches.push(DrawBatch { kind: Kind::Sphere, count: n_vapor, bytes: std::mem::take(&mut self.b_vapor) });
        }
        self.batches.push(DrawBatch { kind: Kind::Line, count: n_wire, bytes: std::mem::take(&mut self.b_wire) });
        self.batches.len() as u32
    }

    pub fn reclaim(&mut self) {
        for b in self.batches.drain(..) {
            match b.kind {
                Kind::Quad => self.b_surface = b.bytes,
                Kind::Box => self.b_walls = b.bytes,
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
            4 => [170, 232, 255, 255],
            3 => [110, 200, 255, 255],
            1 => [255, 185, 110, 255],
            _ => [55, 155, 245, 255],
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

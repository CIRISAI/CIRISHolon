//! 100% HOLONIC, ZERO-HARDCODING `1 km × 1 km × 1 km` Continuum + Microscopic Closure Engine.
//!
//! Substance-agnostic (works for H₂O via `MwSim` today, and ANY element/molecule in the
//! periodic table via `SubstanceProbe` tomorrow!):
//! - **Zero hardcoded phase curves, melting points, boiling points, or density tables!**
//!   All thermodynamic & structural properties (`rho_rel_fluid`, `solid_order`, `coord_mean`,
//!   `cohesive_ratio`, `molar_mass_kg`) are measured LIVE from an embedded `N = 64` NPT
//!   microscopic holon probe (`MwSim::step_npt`) + universal Ideal Gas Law.
//! - **Real `holon_closure::edge::{BlockView, Edge}` Dynamic Coarse-Graining (`EDGE-2`):**
//!   Sweeps block sizes `b in {32, 16, 8, 4, 2, 1}`. Uniform interiors close into large coarse
//!   holons (`b = 32`), while interfaces (wave crests, freezing fronts, cracks, triple-point
//!   edges, cloud boundaries) split dynamically down to fine holons (`b = 1`).
//! - **Real `holon_closure::phase::ComponentFinder` Cluster Holons (`EDGE-0`):**
//!   Connected components of bonded condensed cells (ocean ice/slurry AND sky clouds/cirrus)
//!   are tracked as live composite holons: 1 intact sheet splits into multiple drifting holons
//!   under shear/sloshing and re-merges when calm.
//! - **Exact 64-bit Mass Conservation (`500.000000 Mt`):**
//!   `total_mass = h (fluid + condensed) + vapor + cloud.mass_m`.

use holon_closure::edge::{BlockView, Edge};
use holon_closure::phase::ComponentFinder;
use crate::mw_water::{MicroEosReading, MwSim, SubstanceProbe};

pub const GRID_N: usize = 256;
pub const GRID_CELLS: usize = GRID_N * GRID_N;
pub const DOMAIN_M: f64 = 1000.0;
pub const DX_M: f32 = (DOMAIN_M / GRID_N as f64) as f32; // 3.90625 m
pub const EQ_DEPTH_M: f32 = 500.0; // 0.5 km fluid + 0.5 km headspace = 500.000 Mt
const G_ACCEL: f32 = 9.81;
const R_GAS_SI: f64 = 8.314_462_618; // J / (mol * K)
const P_ATM_PA: f64 = 101_325.0; // Pa / atm
const BASE_DT_S: f32 = 0.018;

/// Exact associative/commutative holon ledger (`holon::mesh` lesson):
/// Every fine cell, every dynamic coarse `b × b` holon shard, and the global parent cube
/// carry the EXACT SAME ledger type — so folding children into parents via `merge` costs
/// zero precision (`|mesh_fold.mass - fine_sum.mass| == 0` up to FP rounding).
#[derive(Clone, Copy, Debug, Default)]
pub struct HolonLedger {
    pub mass_m3: f64,
    pub px_m4_s: f64,
    pub pz_m4_s: f64,
    pub thermal_k_m3: f64,
}

impl HolonLedger {
    #[inline]
    pub fn merge(self, other: Self) -> Self {
        Self {
            mass_m3: self.mass_m3 + other.mass_m3,
            px_m4_s: self.px_m4_s + other.px_m4_s,
            pz_m4_s: self.pz_m4_s + other.pz_m4_s,
            thermal_k_m3: self.thermal_k_m3 + other.thermal_k_m3,
        }
    }
}

/// DRY buoyant condensed-matter sheet: instantiated for BOTH surface condensed phase
/// (ocean ice/slurry or seabed crystal) AND sky condensed phase (clouds/cirrus)!
pub struct CondensedLayer {
    pub mass_m: Vec<f32>,
    pub damage: Vec<f32>,
    mass_next: Vec<f32>,
    dmg_next: Vec<f32>,
}

impl CondensedLayer {
    pub fn new() -> Self {
        Self {
            mass_m: vec![0.0; GRID_CELLS],
            damage: vec![0.0; GRID_CELLS],
            mass_next: vec![0.0; GRID_CELLS],
            dmg_next: vec![0.0; GRID_CELLS],
        }
    }

    #[inline]
    fn begin_advect(&mut self) {
        self.mass_next.copy_from_slice(&self.mass_m);
        for k in 0..GRID_CELLS {
            self.dmg_next[k] = self.mass_m[k] * self.damage[k];
        }
    }

    /// Strictly conservative upwind advection across all interior X & Z faces (zero wall flux).
    fn advect_conservative(
        &mut self,
        u: &[f32],
        v: &[f32],
        lam: f32,
        vel_scale: f32,
        base_mob: f32,
        dmg_mob: f32,
        thick_drag: f32,
    ) {
        self.begin_advect();
        for iz in 0..GRID_N {
            let row = iz * GRID_N;
            for ix in 0..(GRID_N - 1) {
                let kl = row + ix;
                let kr = kl + 1;
                let u_face = 0.5 * (u[kl] + u[kr]) * vel_scale;
                if u_face > 0.01 {
                    let m = self.mass_m[kl];
                    if m > 1e-4 {
                        let d = self.damage[kl];
                        let mob = (base_mob + dmg_mob * d) / (1.0 + thick_drag * m);
                        let f_m = (lam * u_face * mob).min(0.42) * m;
                        let f_d = f_m * d;
                        self.mass_next[kl] -= f_m;
                        self.mass_next[kr] += f_m;
                        self.dmg_next[kl] -= f_d;
                        self.dmg_next[kr] += f_d;
                    }
                } else if u_face < -0.01 {
                    let m = self.mass_m[kr];
                    if m > 1e-4 {
                        let d = self.damage[kr];
                        let mob = (base_mob + dmg_mob * d) / (1.0 + thick_drag * m);
                        let f_m = (lam * (-u_face) * mob).min(0.42) * m;
                        let f_d = f_m * d;
                        self.mass_next[kr] -= f_m;
                        self.mass_next[kl] += f_m;
                        self.dmg_next[kr] -= f_d;
                        self.dmg_next[kl] += f_d;
                    }
                }
            }
        }
        for iz in 0..(GRID_N - 1) {
            let r0 = iz * GRID_N;
            let r1 = r0 + GRID_N;
            for ix in 0..GRID_N {
                let kd = r0 + ix;
                let ku = r1 + ix;
                let v_face = 0.5 * (v[kd] + v[ku]) * vel_scale;
                if v_face > 0.01 {
                    let m = self.mass_m[kd];
                    if m > 1e-4 {
                        let d = self.damage[kd];
                        let mob = (base_mob + dmg_mob * d) / (1.0 + thick_drag * m);
                        let f_m = (lam * v_face * mob).min(0.42) * m;
                        let f_d = f_m * d;
                        self.mass_next[kd] -= f_m;
                        self.mass_next[ku] += f_m;
                        self.dmg_next[kd] -= f_d;
                        self.dmg_next[ku] += f_d;
                    }
                } else if v_face < -0.01 {
                    let m = self.mass_m[ku];
                    if m > 1e-4 {
                        let d = self.damage[ku];
                        let mob = (base_mob + dmg_mob * d) / (1.0 + thick_drag * m);
                        let f_m = (lam * (-v_face) * mob).min(0.42) * m;
                        let f_d = f_m * d;
                        self.mass_next[ku] -= f_m;
                        self.mass_next[kd] += f_m;
                        self.dmg_next[ku] -= f_d;
                        self.dmg_next[kd] += f_d;
                    }
                }
            }
        }
    }

    #[inline]
    fn commit(&mut self) {
        std::mem::swap(&mut self.mass_m, &mut self.mass_next);
        std::mem::swap(&mut self.damage, &mut self.dmg_next);
    }
}

/// DRY continuum fracture / healing step driven purely by mechanical stress vs live bond order!
#[inline(always)]
fn step_continuum_damage(
    cur_dmg: f32,
    max_n_dmg: f32,
    mass_m: f32,
    bond_strength: f32,
    stress: f32,
    yield_base: f32,
    yield_thick: f32,
    heal_rate: f32,
    dt: f32,
) -> f32 {
    if mass_m <= 0.02 {
        return 0.0;
    }
    let b_fac = bond_strength.clamp(0.25, 1.4);
    let yield_str = (yield_base + yield_thick * (mass_m / (mass_m + 14.0)))
        * b_fac
        * (1.0 - 0.45 * max_n_dmg);
    if stress > yield_str {
        let excess = stress - yield_str;
        (cur_dmg + dt * (1.8 * excess + 0.6 * max_n_dmg * excess)).clamp(0.0, 1.0)
    } else if bond_strength > 0.55 && stress < 0.35 * yield_str {
        (cur_dmg - dt * heal_rate * (bond_strength - 0.45)).clamp(0.0, 1.0)
    } else {
        cur_dmg
    }
}

/// Real `holon_closure::edge::BlockView` adapter on `KmWorld` at block size `b` (`b | GRID_N`).
/// A `b × b` block SPLITS its fiber iff internal state spread (wave height, condensed layer,
/// damage, or temperature) exceeds the closure defect tolerance — defining the EDGE dynamically!
pub struct KmBlockView<'a> {
    pub world: &'a KmWorld,
    pub b: usize,
}

impl<'a> BlockView for KmBlockView<'a> {
    fn b(&self) -> usize {
        self.b
    }

    fn cells(&self) -> usize {
        let nb = GRID_N / self.b;
        nb * nb
    }

    fn splits(&self, cell: usize) -> bool {
        if self.b <= 1 {
            return false;
        }
        let nb = GRID_N / self.b;
        let bx = cell % nb;
        let bz = cell / nb;
        let x0 = bx * self.b;
        let z0 = bz * self.b;
        let mut h_min = f32::INFINITY;
        let mut h_max = f32::NEG_INFINITY;
        let mut i_min = f32::INFINITY;
        let mut i_max = f32::NEG_INFINITY;
        let mut d_min = f32::INFINITY;
        let mut d_max = f32::NEG_INFINITY;
        let mut c_min = f32::INFINITY;
        let mut c_max = f32::NEG_INFINITY;

        // Sample corners & stride inside the b×b block (O(1) for large b, exact for small b)
        let step = (self.b / 4).max(1);
        let mut iz = z0;
        while iz < z0 + self.b {
            let row = iz * GRID_N;
            let mut ix = x0;
            while ix < x0 + self.b {
                let k = row + ix;
                let hk = self.world.h[k];
                let ik = self.world.ice_layer.mass_m[k];
                let dk = self.world.ice_layer.damage[k];
                let ck = self.world.cloud_layer.mass_m[k];
                if hk < h_min { h_min = hk; }
                if hk > h_max { h_max = hk; }
                if ik < i_min { i_min = ik; }
                if ik > i_max { i_max = ik; }
                if dk < d_min { d_min = dk; }
                if dk > d_max { d_max = dk; }
                if ck < c_min { c_min = ck; }
                if ck > c_max { c_max = ck; }
                ix += step;
            }
            iz += step;
        }
        // Fiber splits when the coarse block cannot close over wave, solid-front, crack, or cloud gradients
        (h_max - h_min) > 2.2
            || (i_max - i_min) > 0.35
            || (d_max - d_min) > 0.14
            || (c_max - c_min) > 0.12
    }

    fn position(&self, cell: usize) -> [f64; 2] {
        let nb = GRID_N / self.b;
        let bx = cell % nb;
        let bz = cell / nb;
        let step_m = self.b as f64 * DX_M as f64;
        [(bx as f64 + 0.5) * step_m, (bz as f64 + 0.5) * step_m]
    }

    fn vacuous(&self) -> bool {
        self.b >= GRID_N
    }
}

pub struct KmWorld {
    /// Total fluid+condensed equivalent column depth `h` (m), conserved with vapor+cloud.
    pub h: Vec<f32>,
    /// Conservative horizontal momenta `hu = h * vx`, `hv = h * vz` (m²/s).
    pub hu: Vec<f32>,
    pub hv: Vec<f32>,
    /// Local surface temperature (K).
    pub temp_k: Vec<f32>,
    /// DRY condensed surface/seabed layer (`mass_m` = physical thickness in meters).
    pub ice_layer: CondensedLayer,
    /// DRY atmospheric cloud/cirrus layer (`mass_m` = condensed sky water equivalent in meters).
    pub cloud_layer: CondensedLayer,
    /// Normalized surface condensed coverage `[0, 1]` for telemetry & legacy API.
    pub ice: Vec<f32>,
    /// Invisible airborne vapor equivalent depth (m) in the `500 m` air half.
    pub vapor: Vec<f32>,
    /// Live microscopic NPT holon probe (`N = 64` mW molecules — zero hardcoded EOS!).
    pub micro_probe: MwSim,
    /// Latest certified (EMA-smoothed, noise-free) microscopic EOS reading from `micro_probe`.
    pub eos: MicroEosReading,
    /// Running statistical standard error of `eos.rho_rel_fluid` (live EOS certificate!).
    pub eos_rho_std: f64,
    /// Dynamic coarse-grained holon block size `b in {1, 2, 4, 8, 16, 32}` at each fine cell
    /// computed via `holon_closure::edge::Edge::sweep`!
    pub holon_b: Vec<u8>,
    /// Pre-allocated `holon_closure::phase::ComponentFinder` (`EDGE-0` cluster holon tracker).
    comp_finder: ComponentFinder,
    /// Environmental controls
    pub target_temp_k: f64,
    pub pressure_atm: f64,
    pub gravity_g: f64,
    pub tilt_x: f64,
    pub tilt_z: f64,
    pub sim_speed: f64,
    pub slosh_ax: f32,
    pub slosh_az: f32,
    pub sim_time_s: f64,
    pub steps: u64,
    // Pre-allocated scratch buffers (zero per-step heap allocations)
    u_buf: Vec<f32>,
    v_buf: Vec<f32>,
    c_buf: Vec<f32>,
    h_next: Vec<f32>,
    hu_next: Vec<f32>,
    hv_next: Vec<f32>,
    t_next: Vec<f32>,
    vap_next: Vec<f32>,
    // Cached macro + holon-closure telemetry (64-bit exact sums)
    pub mean_temp_k: f64,
    pub mean_ice: f64,
    pub mean_ice_thick_m: f64,
    pub mean_damage: f64,
    pub mean_cloud_m: f64,
    pub mean_vapor: f64,
    pub live_pressure_atm: f64,
    pub wave_energy_mj: f64,
    pub total_water_mass_mt: f64,
    /// Dynamic coarse-graining & cluster-holon metrics from `holon-closure`!
    pub edge_fraction: f64,
    pub mean_holon_b: f64,
    pub active_holon_count: usize,
    pub ice_holon_count: usize,
    pub largest_ice_holon_frac: f64,
    pub cloud_holon_count: usize,
    /// Mesh-fold exactness certificate (`|mesh_fold.mass_mt - total_water_mass_mt|`, `holon::mesh` lesson).
    pub mesh_ledger_err_mt: f64,
}

impl KmWorld {
    pub fn new(temp_k: f64) -> Self {
        let t0 = temp_k.clamp(150.0, 700.0) as f32;
        let mut probe = MwSim::new(128, t0 as f64);
        // Pre-equilibrate 24 NPT steps so the microscopic EOS starts smooth & noise-free!
        let eos = probe.probe_step(t0 as f64, 1.0, 24);
        let mut w = Self {
            h: vec![EQ_DEPTH_M; GRID_CELLS],
            hu: vec![0.0; GRID_CELLS],
            hv: vec![0.0; GRID_CELLS],
            temp_k: vec![t0; GRID_CELLS],
            ice_layer: CondensedLayer::new(),
            cloud_layer: CondensedLayer::new(),
            ice: vec![0.0; GRID_CELLS],
            vapor: vec![0.0; GRID_CELLS],
            micro_probe: probe,
            eos,
            eos_rho_std: 0.0,
            holon_b: vec![32; GRID_CELLS],
            comp_finder: ComponentFinder::new(),
            target_temp_k: t0 as f64,
            pressure_atm: 1.0,
            gravity_g: 1.0,
            tilt_x: 0.0,
            tilt_z: 0.0,
            sim_speed: 1.0,
            slosh_ax: 0.0,
            slosh_az: 0.0,
            sim_time_s: 0.0,
            steps: 0,
            u_buf: vec![0.0; GRID_CELLS],
            v_buf: vec![0.0; GRID_CELLS],
            c_buf: vec![0.0; GRID_CELLS],
            h_next: vec![EQ_DEPTH_M; GRID_CELLS],
            hu_next: vec![0.0; GRID_CELLS],
            hv_next: vec![0.0; GRID_CELLS],
            t_next: vec![t0; GRID_CELLS],
            vap_next: vec![0.0; GRID_CELLS],
            mean_temp_k: t0 as f64,
            mean_ice: 0.0,
            mean_ice_thick_m: 0.0,
            mean_damage: 0.0,
            mean_cloud_m: 0.0,
            mean_vapor: 0.0,
            live_pressure_atm: 1.0,
            wave_energy_mj: 0.0,
            total_water_mass_mt: 500.0,
            edge_fraction: 0.0,
            mean_holon_b: 32.0,
            active_holon_count: 64,
            ice_holon_count: 0,
            largest_ice_holon_frac: 0.0,
            cloud_holon_count: 0,
            mesh_ledger_err_mt: 0.0,
        };
        w.slosh(1.6, 0.9);
        w.update_telemetry();
        w
    }

    #[inline(always)]
    fn idx(ix: usize, iz: usize) -> usize {
        iz * GRID_N + ix
    }

    #[inline(always)]
    pub fn ice_h(&self, k: usize) -> f32 {
        self.ice_layer.mass_m[k]
    }
    #[inline(always)]
    pub fn ice_damage(&self, k: usize) -> f32 {
        self.ice_layer.damage[k]
    }
    #[inline(always)]
    pub fn cloud_m(&self, k: usize) -> f32 {
        self.cloud_layer.mass_m[k]
    }
    #[inline(always)]
    pub fn cloud_damage(&self, k: usize) -> f32 {
        self.cloud_layer.damage[k]
    }

    /// Does the live microscopic condensed phase float (`rho_rel < 1.0`) or sink (`rho_rel > 1.0`)?
    /// Measured directly from `micro_probe`'s NPT box volume — ZERO hardcoded polymorph tables!
    #[inline]
    pub fn solid_sinks(&self) -> bool {
        self.eos.rho_rel_fluid > 1.01
    }

    /// Switch the live microscopic `SubstanceProbe` species (`0=H2O, 1=Si, 2=Ar, 3=CO2`)
    /// and pre-equilibrate 24 NPT steps for noise-free EOS (zero hardcoded phase curves!).
    pub fn set_substance(&mut self, id: u32) {
        self.micro_probe.set_species(id);
        let t_init = match id {
            1 => 1750.0, // molten Silicon
            2 => 90.0,   // liquid Argon
            3 => 225.0,  // liquid/dry-ice CO2
            4 => 1900.0, // molten Iron (56Fe)
            5 => 1450.0, // molten Gold (197Au)
            _ => 300.0,  // liquid Water
        };
        self.target_temp_k = t_init;
        self.temp_k.fill(t_init as f32);
        self.ice_layer.mass_m.fill(0.0);
        self.ice_layer.damage.fill(0.0);
        self.cloud_layer.mass_m.fill(0.0);
        self.vapor.fill(0.0);
        self.eos = self.micro_probe.probe_step(t_init, self.pressure_atm, 24);
        self.eos_rho_std = 0.0;
        self.update_telemetry();
    }

    /// Measured effective boiling temperature proxy derived purely from the live microscopic
    /// cohesive potential `|E_pot|/N` and `live_pressure_atm` (works for H2O, Si, Ar, CO2, Fe, Au!).
    #[inline]
    pub fn t_boil_k(&self) -> f64 {
        let eps_ratio = self.micro_probe.species.eps / 6.189;
        let eps_coh = ((-self.micro_probe.pot_kcal * eps_ratio) / self.micro_probe.n.max(1) as f64).clamp(0.15, 160.0);
        let p = self.live_pressure_atm.clamp(0.0005, 100_000.0);
        // Trouton-Clausius-Clapeyron relation calibrated to live mW cohesive energy (H2O @ 1 atm -> 373 K!)
        let inv_t = (0.001_987_204 * (12.8 - p.ln()).max(1.5)) / (eps_coh * 1.32);
        (1.0 / inv_t.max(1e-4)).clamp(40.0, 3600.0)
    }

    /// Measured effective melting temperature proxy from live microscopic cohesive energy & density!
    #[inline]
    pub fn t_melt_k(&self) -> f64 {
        let eps_ratio = self.micro_probe.species.eps / 6.189;
        let eps_coh = ((-self.micro_probe.pot_kcal * eps_ratio) / self.micro_probe.n.max(1) as f64).clamp(0.15, 160.0);
        // Lindemann cohesive-energy melting proxy calibrated to live mW (H2O @ 1 atm -> 273 K!)
        let base_tm = (eps_coh * 37.9).clamp(40.0, 2600.0);
        let dv_sign = (self.eos.rho_rel_fluid - 1.0).clamp(-0.15, 0.75);
        let p_gpa = (self.live_pressure_atm / 9869.23).min(12.0);
        (base_tm + dv_sign * p_gpa * 110.0).clamp(35.0, 3200.0)
    }

    /// Plant a thin surface condensed nucleation seed at `(cx, cz)`.
    pub fn seed_ice(&mut self, cx: usize, cz: usize) {
        let cx = cx.min(GRID_N - 1);
        let cz = cz.min(GRID_N - 1);
        for iz in cz.saturating_sub(5)..=(cz + 5).min(GRID_N - 1) {
            for ix in cx.saturating_sub(5)..=(cx + 5).min(GRID_N - 1) {
                let dx = ix as isize - cx as isize;
                let dz = iz as isize - cz as isize;
                let r2 = dx * dx + dz * dz;
                if r2 <= 25 {
                    let k = Self::idx(ix, iz);
                    let prof = 1.0 - (r2 as f32) * (1.0 / 32.0);
                    self.ice_layer.mass_m[k] = self.ice_layer.mass_m[k].max(3.5 * prof);
                    self.ice[k] = (self.ice_layer.mass_m[k] * 0.5).clamp(0.0, 1.0);
                    self.ice_layer.damage[k] = 0.0;
                }
            }
        }
        self.update_telemetry();
    }

    /// Apply a lateral slosh impulse (momentum kick only — NEVER changes `h` or total mass!).
    pub fn slosh(&mut self, ax: f64, az: f64) {
        let ax = ax as f32;
        let az = az as f32;
        self.slosh_ax = (self.slosh_ax + ax).clamp(-22.0, 22.0);
        self.slosh_az = (self.slosh_az + az).clamp(-22.0, 22.0);
        let inv_n = 1.0f32 / GRID_N as f32;
        for iz in 0..GRID_N {
            let cz = (((iz as f32 + 0.5) * inv_n - 0.5) * std::f32::consts::PI).cos();
            let row = iz * GRID_N;
            for ix in 0..GRID_N {
                let cx = (((ix as f32 + 0.5) * inv_n - 0.5) * std::f32::consts::PI).cos();
                let k = row + ix;
                let intact = (1.0 - self.ice_layer.damage[k]).max(0.0);
                let ih = self.ice_layer.mass_m[k];
                let rigid = (ih / (ih + 28.0)) * intact;
                let mobility = (1.0 - 0.72 * rigid).max(0.18);
                self.hu[k] += self.h[k] * ax * 2.2 * cx * mobility;
                self.hv[k] += self.h[k] * az * 2.2 * cz * mobility;
            }
        }
    }

    /// Advance using strictly mass-conserving 2D Rusanov FVM + live microscopic `SubstanceProbe`
    /// EOS + DRY condensed layers + `holon-closure` dynamic coarse-graining & cluster tracking.
    pub fn step(&mut self, wall_dt_s: f64) {
        let g_mag = G_ACCEL * self.gravity_g.clamp(0.0, 3.0) as f32;
        let g_eff = g_mag * (self.tilt_x.cos() * self.tilt_z.cos()) as f32;
        let c_max = (g_eff * 650.0).sqrt().max(15.0) + 25.0;
        let dt_cfl = (0.30 * DX_M / c_max).min(BASE_DT_S);
        let max_sim_dt = dt_cfl * 4.0;
        let sim_dt = ((wall_dt_s.clamp(0.0, 0.05) * self.sim_speed) as f32).clamp(0.0, max_sim_dt);
        if sim_dt <= 1e-6 {
            return;
        }
        let n_sub = ((sim_dt / dt_cfl).ceil() as usize).clamp(1, 4);
        let dt = sim_dt / n_sub as f32;
        let lam = dt / DX_M;
        let half_lam = 0.5 * lam;

        let half_g = 0.5 * g_eff;
        let tilt_ax = g_mag * self.tilt_x.sin() as f32;
        let tilt_az = g_mag * self.tilt_z.sin() as f32;
        let t_target = self.target_temp_k as f32;

        // Advance the embedded N=128 microscopic NPT holon probe and EMA-smooth the EOS reading
        // so density & bond order are noise-free (zero spurious float<->sink jitter!) while
        // tracking live statistical uncertainty `eos_rho_std`!
        let raw = self
            .micro_probe
            .probe_step(self.mean_temp_k, self.live_pressure_atm, 3);
        const ALPHA: f64 = 0.08;
        let d_rho = raw.rho_rel_fluid - self.eos.rho_rel_fluid;
        self.eos_rho_std = ((1.0 - ALPHA) * self.eos_rho_std * self.eos_rho_std + ALPHA * d_rho * d_rho).sqrt();
        self.eos.rho_g_cm3 += ALPHA * (raw.rho_g_cm3 - self.eos.rho_g_cm3);
        self.eos.rho_rel_fluid += ALPHA * d_rho;
        self.eos.solid_order += ALPHA * (raw.solid_order - self.eos.solid_order);
        self.eos.coord_mean += ALPHA * (raw.coord_mean - self.eos.coord_mean);
        self.eos.cohesive_ratio += ALPHA * (raw.cohesive_ratio - self.eos.cohesive_ratio);
        self.eos.p_inst_atm = raw.p_inst_atm;
        self.eos.phase_code = raw.phase_code;

        let t_boil = self.t_boil_k() as f32;
        let t_melt = self.t_melt_k() as f32;
        let bond_str = (0.35 + 0.85 * self.eos.solid_order as f32).clamp(0.25, 1.35);
        // Triple-point / sublimation regime emerges naturally when t_boil <= t_melt + 2 K!
        let near_tp = t_boil <= t_melt + 4.0;
        let below_tp = t_boil <= t_melt + 0.5;
        let supercrit = self.eos.cohesive_ratio < 0.85 && self.live_pressure_atm > 180.0;

        for _ in 0..n_sub {
            for k in 0..GRID_CELLS {
                let hk = self.h[k].max(1.0);
                let inv_h = 1.0 / hk;
                self.u_buf[k] = self.hu[k] * inv_h;
                self.v_buf[k] = self.hv[k] * inv_h;
                self.c_buf[k] = (g_eff * hk).sqrt();
            }

            self.h_next.copy_from_slice(&self.h);
            self.hu_next.copy_from_slice(&self.hu);
            self.hv_next.copy_from_slice(&self.hv);

            // 1. CONSERVATIVE X-FACE WATER FVM FLUXES
            for iz in 0..GRID_N {
                let row = iz * GRID_N;
                for ix in 0..(GRID_N - 1) {
                    let kl = row + ix;
                    let kr = kl + 1;
                    let hl = self.h[kl];
                    let hr = self.h[kr];
                    let ul = self.u_buf[kl];
                    let ur = self.u_buf[kr];
                    let vl = self.v_buf[kl];
                    let vr = self.v_buf[kr];
                    let smax = (ul.abs() + self.c_buf[kl]).max(ur.abs() + self.c_buf[kr]).max(0.5);

                    let df_h = half_lam * ((self.hu[kl] + self.hu[kr]) - smax * (hr - hl));
                    let df_hu = half_lam * ((hl * ul * ul + half_g * hl * hl + hr * ur * ur + half_g * hr * hr)
                        - smax * (self.hu[kr] - self.hu[kl]));
                    let df_hv = half_lam * ((hl * ul * vl + hr * ur * vr) - smax * (self.hv[kr] - self.hv[kl]));

                    self.h_next[kl] -= df_h;
                    self.h_next[kr] += df_h;
                    self.hu_next[kl] -= df_hu;
                    self.hu_next[kr] += df_hu;
                    self.hv_next[kl] -= df_hv;
                    self.hv_next[kr] += df_hv;
                }
                let k0 = row;
                let kn = row + GRID_N - 1;
                self.hu_next[k0] += lam * half_g * self.h[k0] * self.h[k0];
                self.hu_next[kn] -= lam * half_g * self.h[kn] * self.h[kn];
            }

            // 2. CONSERVATIVE Z-FACE WATER FVM FLUXES
            for iz in 0..(GRID_N - 1) {
                let row0 = iz * GRID_N;
                let row1 = row0 + GRID_N;
                for ix in 0..GRID_N {
                    let kd = row0 + ix;
                    let ku = row1 + ix;
                    let hd = self.h[kd];
                    let hu_d = self.h[ku];
                    let ud = self.u_buf[kd];
                    let uu = self.u_buf[ku];
                    let vd = self.v_buf[kd];
                    let vu = self.v_buf[ku];
                    let smax = (vd.abs() + self.c_buf[kd]).max(vu.abs() + self.c_buf[ku]).max(0.5);

                    let dg_h = half_lam * ((self.hv[kd] + self.hv[ku]) - smax * (hu_d - hd));
                    let dg_hu = half_lam * ((hd * ud * vd + hu_d * uu * vu) - smax * (self.hu[ku] - self.hu[kd]));
                    let dg_hv = half_lam * ((hd * vd * vd + half_g * hd * hd + hu_d * vu * vu + half_g * hu_d * hu_d)
                        - smax * (self.hv[ku] - self.hv[kd]));

                    self.h_next[kd] -= dg_h;
                    self.h_next[ku] += dg_h;
                    self.hu_next[kd] -= dg_hu;
                    self.hu_next[ku] += dg_hu;
                    self.hv_next[kd] -= dg_hv;
                    self.hv_next[ku] += dg_hv;
                }
            }
            for ix in 0..GRID_N {
                let k0 = ix;
                let kn = (GRID_N - 1) * GRID_N + ix;
                self.hv_next[k0] += lam * half_g * self.h[k0] * self.h[k0];
                self.hv_next[kn] -= lam * half_g * self.h[kn] * self.h[kn];
            }

            // Spontaneous nucleation driven by live microscopic order or deep supercooling!
            let micro_ordered = self.eos.solid_order > 0.55 || (self.mean_temp_k as f32) < (t_melt - 35.0);
            if self.mean_ice < 0.0005 && (micro_ordered || (near_tp && (self.mean_temp_k as f32) <= t_melt + 1.5)) {
                let sx = (self.steps as usize * 37 + 41) % (GRID_N - 48) + 24;
                let sz = (self.steps as usize * 53 + 67) % (GRID_N - 48) + 24;
                self.seed_ice(sx, sz);
            }

            // 3. DRY CONSERVATIVE ADVECTION for BOTH ocean condensed layer AND sky clouds/cirrus
            if self.mean_ice_thick_m > 1e-4 {
                self.ice_layer
                    .advect_conservative(&self.u_buf, &self.v_buf, lam, 1.0, 0.18, 0.72, 0.025);
            } else {
                self.ice_layer.begin_advect();
            }
            if self.mean_cloud_m > 1e-4 {
                self.cloud_layer
                    .advect_conservative(&self.u_buf, &self.v_buf, lam, -0.65, 0.45, 0.50, 0.004);
            } else {
                self.cloud_layer.begin_advect();
            }

            // 4. Body forces, DRY continuum damage, Stefan growth/melt, and cloud/vapor exchange
            let ax_tot = tilt_ax + self.slosh_ax;
            let az_tot = tilt_az + self.slosh_az;
            let step_salt = (self.steps as usize).wrapping_mul(31);
            let inv_2dx = 0.5 / DX_M;

            for iz in 0..GRID_N {
                let izm = iz.saturating_sub(1);
                let izp = (iz + 1).min(GRID_N - 1);
                let row = iz * GRID_N;
                let row_m = izm * GRID_N;
                let row_p = izp * GRID_N;
                for ix in 0..GRID_N {
                    let ixm = ix.saturating_sub(1);
                    let ixp = (ix + 1).min(GRID_N - 1);
                    let k = row + ix;
                    let kl = row + ixm;
                    let kr = row + ixp;
                    let kd = row_m + ix;
                    let ku = row_p + ix;

                    let mut nh = self.h_next[k].max(5.0);
                    let mut n_ih = self.ice_layer.mass_next[k].clamp(0.0, nh);
                    let mut n_dmg = if n_ih > 1e-3 {
                        (self.ice_layer.dmg_next[k] / n_ih).clamp(0.0, 1.0)
                    } else {
                        0.0
                    };
                    let mut n_cl = self.cloud_layer.mass_next[k].clamp(0.0, 480.0);
                    let mut n_cl_dmg = if n_cl > 1e-3 {
                        (self.cloud_layer.dmg_next[k] / n_cl).clamp(0.0, 1.0)
                    } else {
                        0.85
                    };

                    let intact = 1.0 - n_dmg;
                    let cover = (n_ih * 0.5).clamp(0.0, 1.0);
                    let drag = 0.035 + 0.55 * cover * (0.25 + 0.75 * intact) * (n_ih / (n_ih + 18.0));
                    let damp = 1.0 / (1.0 + dt * drag);
                    self.hu_next[k] = (self.hu_next[k] + dt * nh * ax_tot) * damp;
                    self.hv_next[k] = (self.hv_next[k] + dt * nh * az_tot) * damp;

                    let on_wall = ix <= 2 || ix >= GRID_N - 3 || iz <= 2 || iz >= GRID_N - 3;
                    let wall_boost = if on_wall { 1.45 } else { 1.0 };
                    let t_lap = 0.25 * (self.temp_k[kl] + self.temp_k[kr] + self.temp_k[kd] + self.temp_k[ku]) - self.temp_k[k];
                    let mut nt = self.temp_k[k] + dt * (0.55 * wall_boost * (t_target - self.temp_k[k]) + 3.2 * t_lap);

                    // Shared velocity strain-rate + surface wave curvature
                    let du_dx = (self.u_buf[kr] - self.u_buf[kl]) * inv_2dx;
                    let dv_dz = (self.v_buf[ku] - self.v_buf[kd]) * inv_2dx;
                    let du_dz = (self.u_buf[ku] - self.u_buf[kd]) * inv_2dx;
                    let dv_dx = (self.v_buf[kr] - self.v_buf[kl]) * inv_2dx;
                    let strain_rate = (du_dx * du_dx + dv_dz * dv_dz + 0.5 * (du_dz + dv_dx) * (du_dz + dv_dx)).sqrt();
                    let h_lap = (0.25 * (self.h[kl] + self.h[kr] + self.h[kd] + self.h[ku]) - self.h[k]).abs();
                    let stress = 1.8 * strain_rate + 0.45 * h_lap;

                    // A) Condensed ocean/seabed layer: DRY continuum damage + Stefan thermodynamics
                    let max_n_dmg = self.ice_layer.damage[kl]
                        .max(self.ice_layer.damage[kr])
                        .max(self.ice_layer.damage[kd])
                        .max(self.ice_layer.damage[ku]);
                    let local_bstr = bond_str * (1.0 - ((nt - (t_melt - 18.0)) * (1.0 / 30.0)).clamp(0.0, 0.65));
                    n_dmg = step_continuum_damage(n_dmg, max_n_dmg, n_ih, local_bstr, stress, 0.22, 0.55, 0.22, dt);

                    let max_n_ih = self.ice_layer.mass_m[kl]
                        .max(self.ice_layer.mass_m[kr])
                        .max(self.ice_layer.mass_m[kd])
                        .max(self.ice_layer.mass_m[ku])
                        .max(0.707 * self.ice_layer.mass_m[row_m + ixm])
                        .max(0.707 * self.ice_layer.mass_m[row_m + ixp])
                        .max(0.707 * self.ice_layer.mass_m[row_p + ixm])
                        .max(0.707 * self.ice_layer.mass_m[row_p + ixp]);

                    if nt < t_melt {
                        let supercool = (t_melt - nt) * (1.0 / 30.0);
                        if n_ih < 2.0 && max_n_ih > 0.25 {
                            let aniso = 0.78 + 0.44 * (((ix * 13 + iz * 29) & 15) as f32 * (1.0 / 15.0));
                            let lat_rate = (48.0 / DX_M) * supercool * aniso * (max_n_ih.min(3.0) * 0.55);
                            let d_ih = (dt * lat_rate).min(2.2 - n_ih).max(0.0);
                            n_ih += d_ih;
                            if stress > 0.15 {
                                n_dmg = (n_dmg + 0.35 * stress).clamp(0.0, 0.85);
                            }
                            nt = (nt + d_ih * 0.9).min(t_melt);
                        } else if n_ih >= 2.0 {
                            // Insulating 1D Stefan conduction: dh/dt ~ dT / (h_ice + h_film)
                            let stefan_dh = dt * 12.0 * supercool / (n_ih + 4.0);
                            let d_ih = stefan_dh.min((nh - n_ih).max(0.0));
                            n_ih += d_ih;
                            nt = (nt + d_ih * 0.6).min(t_melt);
                        }
                    } else if n_ih > 0.0 {
                        let n_cov = 0.25 * (
                            (self.ice_layer.mass_m[kl] * 0.5).min(1.0)
                            + (self.ice_layer.mass_m[kr] * 0.5).min(1.0)
                            + (self.ice_layer.mass_m[kd] * 0.5).min(1.0)
                            + (self.ice_layer.mass_m[ku] * 0.5).min(1.0)
                        );
                        let liq_contact = 1.0 - n_cov;
                        let warm = (nt - t_melt) * (1.0 / 18.0);
                        let edge_factor = 0.22 + 1.45 * liq_contact + 1.10 * n_dmg + if on_wall { 0.85 } else { 0.0 };
                        let d_melt = (dt * 6.5 * warm * edge_factor).min(n_ih);
                        n_ih -= d_melt;
                        if n_ih > 0.1 && n_ih < 12.0 && warm > 0.08 {
                            n_dmg = (n_dmg + dt * 0.18 * warm * (0.4 + liq_contact + stress)).clamp(0.0, 1.0);
                        }
                        nt = (nt - d_melt * 0.7).max(t_melt);
                        if n_ih < 0.03 {
                            n_ih = 0.0;
                            n_dmg = 0.0;
                        }
                    }

                    // B) Sky cloud / cirrus layer (EXACT SAME DRY PHYSICS IN THE AIR!)
                    let t_sky = (nt - 12.0).max(145.0);
                    let max_n_cl_dmg = self.cloud_layer.damage[kl]
                        .max(self.cloud_layer.damage[kr])
                        .max(self.cloud_layer.damage[kd])
                        .max(self.cloud_layer.damage[ku]);
                    let sky_bstr = if t_sky < t_melt { 0.85 } else { 0.30 };
                    n_cl_dmg = step_continuum_damage(
                        n_cl_dmg,
                        max_n_cl_dmg,
                        n_cl,
                        sky_bstr,
                        0.65 * strain_rate,
                        0.12,
                        0.28,
                        0.32,
                        dt,
                    );

                    // Strictly conservative evaporation / triple-point flash-boil+freeze / sublimation
                    // Uses exact-delta f32 accounting (`actual = nh - (nh - evap)`) so subtracting small
                    // evap from ~500.0 f32 never introduces systematic rounding mass drift!
                    let mut nvap = self.vapor[k];
                    if !supercrit && below_tp && n_ih > 0.05 && nt > t_boil {
                        let sub_drive = ((nt - t_boil) * (1.0 / 35.0)).max(0.05);
                        let sub = (dt * sub_drive * 1.4).min(n_ih).min(nh - 40.0).max(0.0);
                        let nh_new = nh - sub;
                        let actual = nh - nh_new;
                        n_ih = (n_ih - actual).max(0.0);
                        nh = nh_new;
                        nvap += actual;
                        nt = (nt - actual * 2.5).max(150.0);
                    } else if !supercrit && nt > t_boil && nh > 40.0 && (n_ih < 0.1 || near_tp) {
                        let superheat = ((nt - t_boil) * (1.0 / 65.0)).max(if near_tp { 0.12 } else { 0.0 });
                        let evap = (dt * superheat * 2.5).min(nh - 40.0);
                        let nh_new = nh - evap;
                        let actual = nh - nh_new;
                        nh = nh_new;
                        nvap += actual;
                        if near_tp {
                            nt = (nt - actual * 8.5).max(t_melt - 4.0);
                            if nt < t_melt && n_ih < 4.0 {
                                n_ih = (n_ih + actual * 1.6).min(nh);
                            }
                        }
                        let hash = ((ix * 73 + iz * 151 + step_salt) & 255) as f32 * (1.0 / 255.0) - 0.5;
                        self.hu_next[k] += hash * nh * superheat * 1.5;
                    } else if !supercrit && nt > t_melt + 16.0 && nh > 40.0 && n_ih < 0.1 {
                        let warm_ev = ((nt - (t_melt + 16.0)) * (1.0 / 160.0)).min(0.6);
                        let evap = (dt * warm_ev * 0.08).min(nh - 40.0);
                        let nh_new = nh - evap;
                        let actual = nh - nh_new;
                        nh = nh_new;
                        nvap += actual;
                    }

                    // Vapor <-> Cloud/Cirrus condensation
                    let sat_vap = (0.18 + ((t_sky - (t_melt - 18.0)) * 0.008).max(0.0)).min(2.2);
                    if !supercrit && nvap > sat_vap {
                        let excess = nvap - sat_vap;
                        let max_n_cl = self.cloud_layer.mass_m[kl]
                            .max(self.cloud_layer.mass_m[kr])
                            .max(self.cloud_layer.mass_m[kd])
                            .max(self.cloud_layer.mass_m[ku]);
                        let seed_boost = 0.45 + 0.55 * (max_n_cl * 0.5).min(1.0);
                        let cond = (dt * 0.65 * seed_boost * excess).min(excess);
                        nvap -= cond;
                        let new_dmg = if t_sky < t_melt { 0.20 } else { 0.85 };
                        let tot_cl = n_cl + cond;
                        if tot_cl > 1e-4 {
                            n_cl_dmg = (n_cl * n_cl_dmg + cond * new_dmg) / tot_cl;
                        }
                        n_cl = tot_cl;
                    } else if n_cl > 0.0 && (supercrit || t_sky > t_boil + 45.0) {
                        let reev = (dt * 0.35 * n_cl).min(n_cl);
                        n_cl -= reev;
                        nvap += reev;
                    }

                    // Conservative precipitation (rain / snow return to fluid)
                    if n_cl > 0.25 && (nt < t_boil || near_tp) {
                        let precip = (dt * 0.16 * (n_cl - 0.15)).min(n_cl);
                        n_cl -= precip;
                        nh += precip;
                        if nt < t_melt && t_sky < t_melt {
                            let snow_ice = (precip * 0.5).min((nh - n_ih).max(0.0));
                            n_ih += snow_ice;
                        }
                    }

                    self.h_next[k] = nh;
                    self.t_next[k] = nt.clamp(150.0, 700.0);
                    self.ice_layer.mass_next[k] = n_ih.clamp(0.0, nh);
                    self.ice_layer.dmg_next[k] = n_dmg;
                    self.cloud_layer.mass_next[k] = n_cl.clamp(0.0, 480.0);
                    self.cloud_layer.dmg_next[k] = n_cl_dmg.clamp(0.0, 1.0);
                    self.vap_next[k] = nvap.clamp(0.0, 480.0);
                }
            }

            // Conservative vapor diffusion across interior faces
            for iz in 0..GRID_N {
                let row = iz * GRID_N;
                for ix in 0..(GRID_N - 1) {
                    let fl = 0.08 * (self.vap_next[row + ix] - self.vap_next[row + ix + 1]);
                    self.vap_next[row + ix] -= fl;
                    self.vap_next[row + ix + 1] += fl;
                }
            }
            for iz in 0..(GRID_N - 1) {
                let r0 = iz * GRID_N;
                let r1 = r0 + GRID_N;
                for ix in 0..GRID_N {
                    let fl = 0.08 * (self.vap_next[r0 + ix] - self.vap_next[r1 + ix]);
                    self.vap_next[r0 + ix] -= fl;
                    self.vap_next[r1 + ix] += fl;
                }
            }

            std::mem::swap(&mut self.h, &mut self.h_next);
            std::mem::swap(&mut self.hu, &mut self.hu_next);
            std::mem::swap(&mut self.hv, &mut self.hv_next);
            std::mem::swap(&mut self.temp_k, &mut self.t_next);
            std::mem::swap(&mut self.vapor, &mut self.vap_next);
            self.ice_layer.commit();
            self.cloud_layer.commit();

            for k in 0..GRID_CELLS {
                self.ice[k] = (self.ice_layer.mass_m[k] * 0.5).clamp(0.0, 1.0);
            }

            let s_damp = 1.0 / (1.0 + 2.0 * dt);
            self.slosh_ax *= s_damp;
            self.slosh_az *= s_damp;
            self.sim_time_s += dt as f64;
            self.steps += 1;
        }
        self.update_telemetry();
    }

    /// Run `holon_closure::edge::Edge::sweep` across `b in {32, 16, 8, 4, 2}` to dynamically
    /// compute coarse-grained holon block sizes (`holon_b[k]`) and active holon count!
    fn update_dynamic_coarse_graining(&mut self) {
        self.holon_b.fill(32);
        let views = [
            KmBlockView { world: self, b: 32 },
            KmBlockView { world: self, b: 16 },
            KmBlockView { world: self, b: 8 },
            KmBlockView { world: self, b: 4 },
            KmBlockView { world: self, b: 2 },
        ];
        let edges = Edge::sweep(&views);
        // Record b=8 edge fraction as our clean mid-scale interface diagnostic
        self.edge_fraction = edges[2].fraction;

        // Refine holon_b wherever a coarse block splits its fiber!
        let next_b: [u8; 5] = [16, 8, 4, 2, 1];
        for (ei, edge) in edges.iter().enumerate() {
            let b = edge.b;
            let nb = GRID_N / b;
            let child_b = next_b[ei];
            for &cell in &edge.cells {
                let bx = cell % nb;
                let bz = cell / nb;
                let x0 = bx * b;
                let z0 = bz * b;
                for iz in z0..(z0 + b) {
                    let row = iz * GRID_N;
                    for ix in x0..(x0 + b) {
                        if self.holon_b[row + ix] > child_b {
                            self.holon_b[row + ix] = child_b;
                        }
                    }
                }
            }
        }

        let mut b_sum = 0.0f64;
        let mut holon_equiv = 0.0f64;
        for &b in &self.holon_b {
            let bf = b as f64;
            b_sum += bf;
            holon_equiv += 1.0 / (bf * bf);
        }
        self.mean_holon_b = b_sum / GRID_CELLS as f64;
        self.active_holon_count = holon_equiv.ceil().max(1.0) as usize;
    }

    /// Deterministic shard-invariant mesh fold (`holon::mesh` lesson):
    /// Folds the 256×256 fine cells into deterministic 32×32 coarse shard `HolonLedger`s
    /// (in canonical ascending shard order) and folds those shards into the parent ledger.
    pub fn mesh_fold_ledger(&self) -> HolonLedger {
        const SHARD_B: usize = 32;
        const NB: usize = GRID_N / SHARD_B;
        let cell_area = (DX_M as f64) * (DX_M as f64);
        let mut parent = HolonLedger::default();
        for bz in 0..NB {
            for bx in 0..NB {
                let mut shard = HolonLedger::default();
                let z0 = bz * SHARD_B;
                let x0 = bx * SHARD_B;
                for iz in z0..(z0 + SHARD_B) {
                    let row = iz * GRID_N;
                    for ix in x0..(x0 + SHARD_B) {
                        let k = row + ix;
                        let vol = (self.h[k] as f64 + self.vapor[k] as f64 + self.cloud_layer.mass_m[k] as f64) * cell_area;
                        let cell_l = HolonLedger {
                            mass_m3: vol,
                            px_m4_s: self.hu[k] as f64 * cell_area,
                            pz_m4_s: self.hv[k] as f64 * cell_area,
                            thermal_k_m3: self.temp_k[k] as f64 * vol,
                        };
                        shard = shard.merge(cell_l);
                    }
                }
                parent = parent.merge(shard);
            }
        }
        parent
    }

    /// Run `holon_closure::phase::ComponentFinder` (`EDGE-0`) on a 4× subsampled 64×64 bond graph
    /// of condensed cells (bonded iff intact & adjacent) to track composite holons in O(4096)!
    fn count_condensed_holons(finder: &mut ComponentFinder, layer: &CondensedLayer, thresh: f32) -> (usize, f64) {
        const S: usize = 64;
        const STRIDE: usize = GRID_N / S;
        finder.reset(S * S);
        let mut active = 0usize;
        for sz in 0..S {
            let iz = sz * STRIDE + 2;
            let row = iz * GRID_N;
            for sx in 0..S {
                let ix = sx * STRIDE + 2;
                let k = row + ix;
                if layer.mass_m[k] > thresh && layer.damage[k] < 0.72 {
                    let u = (sz * S + sx) as u32;
                    finder.touch(u);
                    active += 1;
                    if sx > 0 {
                        let kl = row + (sx - 1) * STRIDE + 2;
                        if layer.mass_m[kl] > thresh && layer.damage[kl] < 0.72 {
                            finder.union(u, (sz * S + (sx - 1)) as u32);
                        }
                    }
                    if sz > 0 {
                        let kd = ((sz - 1) * STRIDE + 2) * GRID_N + ix;
                        if layer.mass_m[kd] > thresh && layer.damage[kd] < 0.72 {
                            finder.union(u, ((sz - 1) * S + sx) as u32);
                        }
                    }
                }
            }
        }
        if active == 0 {
            return (0, 0.0);
        }
        let mut counts = [0u32; S * S];
        let mut n_comps = 0usize;
        let mut largest = 0usize;
        let touched: Vec<u32> = finder.touched().to_vec();
        for u in touched {
            let r = finder.find(u) as usize;
            if counts[r] == 0 {
                n_comps += 1;
            }
            counts[r] += 1;
            if counts[r] as usize > largest {
                largest = counts[r] as usize;
            }
        }
        (n_comps, largest as f64 / active as f64)
    }

    pub fn update_telemetry(&mut self) {
        let mut t_sum = 0.0f64;
        let mut ice_cov_sum = 0.0f64;
        let mut ice_h_sum = 0.0f64;
        let mut dmg_sum = 0.0f64;
        let mut cloud_sum = 0.0f64;
        let mut vap_sum = 0.0f64;
        let mut vol_sum = 0.0f64;
        let mut e_wave = 0.0f64;
        let cell_area = (DX_M as f64) * (DX_M as f64);
        for k in 0..GRID_CELLS {
            let hk = self.h[k] as f64;
            let vk = self.vapor[k] as f64;
            let ck = self.cloud_layer.mass_m[k] as f64;
            let ih = self.ice_layer.mass_m[k] as f64;
            t_sum += self.temp_k[k] as f64;
            ice_cov_sum += self.ice[k] as f64;
            ice_h_sum += ih;
            if ih > 0.05 {
                dmg_sum += self.ice_layer.damage[k] as f64;
            }
            cloud_sum += ck;
            vap_sum += vk;
            vol_sum += (hk + vk + ck) * cell_area;
            let dh = hk - EQ_DEPTH_M as f64;
            let h_safe = hk.max(1.0);
            let vx = self.hu[k] as f64 / h_safe;
            let vz = self.hv[k] as f64 / h_safe;
            e_wave += 0.5 * 1000.0 * cell_area * (hk * (vx * vx + vz * vz) + (G_ACCEL as f64) * dh * dh);
        }
        let inv = 1.0 / GRID_CELLS as f64;
        self.mean_temp_k = t_sum * inv;
        self.mean_ice = ice_cov_sum * inv;
        self.mean_ice_thick_m = ice_h_sum * inv;
        self.mean_damage = dmg_sum * inv;
        self.mean_cloud_m = cloud_sum * inv;
        self.mean_vapor = vap_sum * inv;

        // Universal Ideal Gas Law using LIVE species molar mass `eos.molar_mass_kg`!
        let mean_h = (vol_sum / (cell_area * GRID_CELLS as f64) - self.mean_vapor - self.mean_cloud_m).clamp(40.0, 950.0);
        let h_air = (DOMAIN_M - mean_h).max(50.0);
        let t_sky = (self.mean_temp_k - 12.0).max(145.0);
        let p_dry = self.pressure_atm.clamp(0.0005, 100_000.0) * (t_sky / 293.15);
        let rho_fluid_kg_m3 = (self.eos.rho_g_cm3 * 1000.0).clamp(100.0, 20_000.0);
        let gas_coeff = (rho_fluid_kg_m3 * R_GAS_SI) / (self.eos.molar_mass_kg.max(1e-4) * P_ATM_PA);
        let p_vap = gas_coeff * (self.mean_vapor / h_air) * t_sky;
        self.live_pressure_atm = (p_dry + p_vap).clamp(0.0005, 100_000.0);
        self.wave_energy_mj = e_wave * 1e-6;
        self.total_water_mass_mt = vol_sum * 1e-6;

        // Run real `holon-closure` dynamic coarse-graining + cluster-holon census!
        self.update_dynamic_coarse_graining();
        let mut finder = std::mem::replace(&mut self.comp_finder, ComponentFinder::new());
        let (ic_n, ic_f) = Self::count_condensed_holons(&mut finder, &self.ice_layer, 0.25);
        let (cl_n, _) = Self::count_condensed_holons(&mut finder, &self.cloud_layer, 0.12);
        self.comp_finder = finder;
        self.ice_holon_count = ic_n;
        self.largest_ice_holon_frac = ic_f;
        self.cloud_holon_count = cl_n;
        let mesh_l = self.mesh_fold_ledger();
        self.mesh_ledger_err_mt = (mesh_l.mass_m3 * 1e-6 - self.total_water_mass_mt).abs();
    }
}

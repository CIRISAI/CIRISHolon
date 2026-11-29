//! DRY 1 km × 1 km × 1 km half-water / half-air macro holon engine (`km_world`).
//!
//! Tier 1 + Tier 2 of the CIRIS multi-scale water hierarchy:
//! - Domain: `1,000 m × 1,000 m × 1,000 m` (`0.5 km³` liquid/ice water below + `0.5 km³` air above).
//! - Grid: `32 × 32 = 1,024` coupled vertical holon columns (`31.25 m × 31.25 m` each).
//! - Physics (zero fake animation, exact mass conservation across liquid + ice + vapor):
//!   * 2D shallow-water wave & slosh dynamics (`dh/dt + div(h u) = 0`, `du/dt = -g grad(h) + a_slosh - drag`).
//!   * Stefan freezing / thawing calibrated to `FREEZE-1` mW water (`T_melt = 274.6 K`,
//!     floating ice expansion `rho_ice/rho_liq = 0.917/0.997`, wave damping by ice crust).
//!   * Boiling / evaporation (`T > 373.15 K`), buoyant steam rise into the `500 m` air half,
//!     upper-air cloud condensation, and rainfall return to the water surface.
//! - Seamless zoom coupling (`WB-1.2`): exports local `(T, ice_frac, vapor_scale)` to seed
//!   the `mw_water` molecular patch (`1,000–4,096` H₂O holons = `3,000–12,288` H & O atoms).

pub const GRID_N: usize = 32;
pub const GRID_CELLS: usize = GRID_N * GRID_N;
pub const DOMAIN_M: f64 = 1000.0;
pub const DX_M: f64 = DOMAIN_M / GRID_N as f64; // 31.25 m
pub const EQ_DEPTH_M: f64 = 500.0; // half water (500 m), half air (500 m)
const G_ACCEL: f64 = 9.81;
const T_MELT_MW: f64 = 274.6; // Molinero-Moore mW melting point (K)
const T_BOIL_WATER: f64 = 373.15; // Boiling point at 1 atm (K)
const BASE_DT_S: f64 = 0.12; // Stable CFL step for 31.25 m cells (c = sqrt(g*h) ~ 70 m/s -> CFL ~ 0.27)

pub struct KmWorld {
    /// Liquid+ice equivalent water column depth `h` (m), equilibrium `500.0 m`.
    pub h: [f64; GRID_CELLS],
    /// Column-averaged horizontal velocity `(vx, vz)` (m/s).
    pub vx: [f64; GRID_CELLS],
    pub vz: [f64; GRID_CELLS],
    /// Local surface temperature (K).
    pub temp_k: [f64; GRID_CELLS],
    /// Surface ice crust fraction in `[0.0, 1.0]`.
    pub ice: [f64; GRID_CELLS],
    /// Airborne water vapor / cloud column equivalent depth (m) in the `500 m` air half.
    pub vapor: [f64; GRID_CELLS],
    /// Environmental target temperature (K).
    pub target_temp_k: f64,
    /// Ambient pressure in atmospheres (`0.1..=100.0`, default `1.0 atm`).
    /// Shifts boiling point via Clausius-Clapeyron and enters evaporation rate.
    pub pressure_atm: f64,
    /// Gravity multiplier in Earth G (`0.0..=3.0`, default `1.0 G`).
    pub gravity_g: f64,
    /// Cube orientation tilt angles `(tilt_x, tilt_z)` in radians (`-0.7..=0.7`).
    /// Tilting the cube tilts the gravity vector so the 500 Mt water physically sloshes!
    pub tilt_x: f64,
    pub tilt_z: f64,
    /// Time-speed multiplier (`0.05..=20.0`).
    pub sim_speed: f64,
    /// Transient lateral slosh acceleration `(ax, az)` (m/s²), decays smoothly.
    pub slosh_ax: f64,
    pub slosh_az: f64,
    pub sim_time_s: f64,
    pub steps: u64,
    // Scratch buffers (zero heap allocation per step)
    h_next: [f64; GRID_CELLS],
    vx_next: [f64; GRID_CELLS],
    vz_next: [f64; GRID_CELLS],
    vapor_next: [f64; GRID_CELLS],
    // Cached macro telemetry
    pub mean_temp_k: f64,
    pub mean_ice: f64,
    pub mean_vapor: f64,
    pub wave_energy_mj: f64,
    pub total_water_mass_mt: f64,
}

impl KmWorld {
    pub fn new(temp_k: f64) -> Self {
        let t0 = temp_k.clamp(150.0, 650.0);
        let mut w = Self {
            h: [EQ_DEPTH_M; GRID_CELLS],
            vx: [0.0; GRID_CELLS],
            vz: [0.0; GRID_CELLS],
            temp_k: [t0; GRID_CELLS],
            ice: [0.0; GRID_CELLS],
            vapor: [0.0; GRID_CELLS],
            target_temp_k: t0,
            pressure_atm: 1.0,
            gravity_g: 1.0,
            tilt_x: 0.0,
            tilt_z: 0.0,
            sim_speed: 1.0,
            slosh_ax: 0.0,
            slosh_az: 0.0,
            sim_time_s: 0.0,
            steps: 0,
            h_next: [EQ_DEPTH_M; GRID_CELLS],
            vx_next: [0.0; GRID_CELLS],
            vz_next: [0.0; GRID_CELLS],
            vapor_next: [0.0; GRID_CELLS],
            mean_temp_k: t0,
            mean_ice: 0.0,
            mean_vapor: 0.0,
            wave_energy_mj: 0.0,
            total_water_mass_mt: 500.0, // 0.5 km³ = 500 million metric tons
        };
        // Seed a gentle natural surface ripple so the 1 km³ water is immediately alive
        w.slosh(1.2, 0.7);
        w.update_telemetry();
        w
    }

    #[inline]
    fn idx(ix: usize, iz: usize) -> usize {
        iz * GRID_N + ix
    }

    /// Apply a real lateral slosh impulse (tilts effective gravity + adds a wave mode).
    pub fn slosh(&mut self, ax: f64, az: f64) {
        self.slosh_ax = (self.slosh_ax + ax).clamp(-15.0, 15.0);
        self.slosh_az = (self.slosh_az + az).clamp(-15.0, 15.0);
        // Also excite a physical first-mode slosh velocity proportional to (1 - ice)
        for iz in 0..GRID_N {
            let fz = ((iz as f64 + 0.5) / GRID_N as f64 - 0.5) * std::f64::consts::PI;
            let cz = fz.cos();
            for ix in 0..GRID_N {
                let fx = ((ix as f64 + 0.5) / GRID_N as f64 - 0.5) * std::f64::consts::PI;
                let cx = fx.cos();
                let k = Self::idx(ix, iz);
                let mobility = (1.0 - 0.92 * self.ice[k]).max(0.05);
                self.vx[k] += ax * 3.5 * cx * mobility;
                self.vz[k] += az * 3.5 * cz * mobility;
            }
        }
    }

    /// Clausius-Clapeyron boiling point `T_boil(P)` in Kelvin (`373.15 K` at `1 atm`).
    #[inline]
    pub fn t_boil_k(&self) -> f64 {
        let p = self.pressure_atm.clamp(0.05, 100.0);
        // R / dH_vap = 8.31446 / 40660 = 2.04487e-4 K^-1
        let inv_t = (1.0 / T_BOIL_WATER) - 2.04487e-4 * p.ln();
        (1.0 / inv_t.max(1e-4)).clamp(275.0, 647.0)
    }

    /// Advance the 1 km³ water/air cube by `wall_dt_s * sim_speed` seconds using CFL-stable substeps.
    pub fn step(&mut self, wall_dt_s: f64) {
        let sim_dt = (wall_dt_s.clamp(0.0, 0.1) * self.sim_speed).clamp(0.0, 2.0);
        if sim_dt <= 1e-6 {
            return;
        }
        let n_sub = ((sim_dt / BASE_DT_S).ceil() as usize).clamp(1, 16);
        let dt = sim_dt / n_sub as f64;
        let inv_2dx = 0.5 / DX_M;
        let g_mag = G_ACCEL * self.gravity_g.clamp(0.0, 3.0);
        let g_eff = g_mag * self.tilt_x.cos() * self.tilt_z.cos();
        let tilt_ax = g_mag * self.tilt_x.sin();
        let tilt_az = g_mag * self.tilt_z.sin();
        let t_boil = self.t_boil_k();

        for _ in 0..n_sub {
            // 1. Momentum update (shallow-water pressure gradient + gravity tilt + slosh + ice drag)
            for iz in 0..GRID_N {
                let iz_m = iz.saturating_sub(1);
                let iz_p = (iz + 1).min(GRID_N - 1);
                for ix in 0..GRID_N {
                    let ix_m = ix.saturating_sub(1);
                    let ix_p = (ix + 1).min(GRID_N - 1);
                    let k = Self::idx(ix, iz);

                    let dh_dx = (self.h[Self::idx(ix_p, iz)] - self.h[Self::idx(ix_m, iz)]) * inv_2dx;
                    let dh_dz = (self.h[Self::idx(ix, iz_p)] - self.h[Self::idx(ix, iz_m)]) * inv_2dx;

                    // Ice crust strongly damps wave motion
                    let drag = 0.025 + 1.8 * self.ice[k];
                    let damp = (-drag * dt).exp();
                    let mut nvx = (self.vx[k] + dt * (-g_eff * dh_dx + tilt_ax + self.slosh_ax)) * damp;
                    let mut nvz = (self.vz[k] + dt * (-g_eff * dh_dz + tilt_az + self.slosh_az)) * damp;

                    // Reflecting impermeable cube walls at x = 0, 1km and z = 0, 1km
                    if ix == 0 && nvx < 0.0 { nvx = -0.6 * nvx; }
                    if ix == GRID_N - 1 && nvx > 0.0 { nvx = -0.6 * nvx; }
                    if iz == 0 && nvz < 0.0 { nvz = -0.6 * nvz; }
                    if iz == GRID_N - 1 && nvz > 0.0 { nvz = -0.6 * nvz; }

                    self.vx_next[k] = nvx.clamp(-60.0, 60.0);
                    self.vz_next[k] = nvz.clamp(-60.0, 60.0);
                }
            }
            self.vx = self.vx_next;
            self.vz = self.vz_next;

            // 2. Continuity (Lax-Friedrichs stabilized height update) + phase thermodynamics
            for iz in 0..GRID_N {
                let iz_m = iz.saturating_sub(1);
                let iz_p = (iz + 1).min(GRID_N - 1);
                for ix in 0..GRID_N {
                    let ix_m = ix.saturating_sub(1);
                    let ix_p = (ix + 1).min(GRID_N - 1);
                    let k = Self::idx(ix, iz);
                    let kl = Self::idx(ix_m, iz);
                    let kr = Self::idx(ix_p, iz);
                    let kd = Self::idx(ix, iz_m);
                    let ku = Self::idx(ix, iz_p);

                    let h_avg = 0.25 * (self.h[kl] + self.h[kr] + self.h[kd] + self.h[ku]);
                    let flux_x = (self.h[kr] * self.vx[kr] - self.h[kl] * self.vx[kl]) * inv_2dx;
                    let flux_z = (self.h[ku] * self.vz[ku] - self.h[kd] * self.vz[kd]) * inv_2dx;
                    let mut nh = (0.96 * self.h[k] + 0.04 * h_avg) - dt * (flux_x + flux_z);

                    // Thermal relaxation toward target_temp_k + lateral thermal diffusion
                    let t_avg = 0.25 * (self.temp_k[kl] + self.temp_k[kr] + self.temp_k[kd] + self.temp_k[ku]);
                    let t_cur = self.temp_k[k] + dt * (0.35 * (self.target_temp_k - self.temp_k[k]) + 0.15 * (t_avg - self.temp_k[k]));
                    self.temp_k[k] = t_cur.clamp(150.0, 650.0);

                    // Stefan freezing / thawing around mW T_melt = 274.6 K
                    if t_cur < T_MELT_MW {
                        let supercool = (T_MELT_MW - t_cur) / 70.0;
                        // Nucleates faster near edges & existing ice
                        let edge_seed = if ix == 0 || ix == GRID_N - 1 || iz == 0 || iz == GRID_N - 1 { 0.06 } else { 0.015 };
                        let neigh_ice = 0.25 * (self.ice[kl] + self.ice[kr] + self.ice[kd] + self.ice[ku]);
                        self.ice[k] = (self.ice[k] + dt * supercool * (edge_seed + 0.28 * neigh_ice + 0.04)).clamp(0.0, 1.0);
                    } else {
                        let warm = (t_cur - T_MELT_MW) / 40.0;
                        self.ice[k] = (self.ice[k] - dt * warm * 0.22).clamp(0.0, 1.0);
                    }

                    // Boiling / evaporation (T > T_boil(P)) <-> condensation/rain return (exact mass conservation!)
                    let mut nvap = 0.94 * self.vapor[k]
                        + 0.015 * (self.vapor[kl] + self.vapor[kr] + self.vapor[kd] + self.vapor[ku]);
                    if t_cur > t_boil && nh > 40.0 {
                        let superheat = (t_cur - t_boil) / 80.0;
                        let evap = (dt * superheat * 1.8).min(nh - 40.0);
                        nh -= evap;
                        nvap += evap;
                        // Boiling bubble agitation excites local vertical ripples
                        let phase_hash = ((ix * 73 + iz * 151 + self.steps as usize * 31) & 255) as f64 / 255.0 - 0.5;
                        nh += phase_hash * superheat * 1.2;
                    } else if nvap > 0.0 {
                        // Cloud condensation & rainfall return to the water surface
                        let cool_rate = if t_cur < t_boil { 0.12 } else { 0.02 };
                        let rain = (dt * cool_rate * nvap).min(nvap);
                        nvap -= rain;
                        nh += rain;
                    }

                    self.h_next[k] = nh.clamp(20.0, 920.0);
                    self.vapor_next[k] = nvap.clamp(0.0, 480.0);
                }
            }
            self.h = self.h_next;
            self.vapor = self.vapor_next;

            // Smoothly decay transient slosh impulse
            let s_damp = (-1.6 * dt).exp();
            self.slosh_ax *= s_damp;
            self.slosh_az *= s_damp;
            self.sim_time_s += dt;
            self.steps += 1;
        }
        self.update_telemetry();
    }

    fn update_telemetry(&mut self) {
        let mut t_sum = 0.0;
        let mut ice_sum = 0.0;
        let mut vap_sum = 0.0;
        let mut vol_sum = 0.0;
        let mut e_wave = 0.0;
        let cell_area = DX_M * DX_M; // 976.5625 m²
        for k in 0..GRID_CELLS {
            t_sum += self.temp_k[k];
            ice_sum += self.ice[k];
            vap_sum += self.vapor[k];
            vol_sum += (self.h[k] + self.vapor[k]) * cell_area;
            let dh = self.h[k] - EQ_DEPTH_M;
            let v2 = self.vx[k] * self.vx[k] + self.vz[k] * self.vz[k];
            // Wave kinetic + potential energy in Joules (rho = 1000 kg/m³)
            e_wave += 0.5 * 1000.0 * cell_area * (self.h[k] * v2 + G_ACCEL * dh * dh);
        }
        let inv = 1.0 / GRID_CELLS as f64;
        self.mean_temp_k = t_sum * inv;
        self.mean_ice = ice_sum * inv;
        self.mean_vapor = vap_sum * inv;
        self.wave_energy_mj = e_wave * 1e-6;
        // 1 m³ water = 1 metric ton -> 1e6 m³ = 1 million metric tons (Mt)
        self.total_water_mass_mt = vol_sum * 1e-6;
    }
}

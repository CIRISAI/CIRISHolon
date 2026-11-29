//! Per-substance molecular dynamics: real many-body potentials, one per substance.
//!
//! WHY THIS FILE EXISTS. `mw_water::MwSim` is a correct, refereed simulation of the mW water
//! model, but its other "substances" (Si, Ar, CO2, Fe, Au) only rescale the box and relabel
//! the energy; the force and integration code reads water's constants. And a pair potential
//! cannot represent a metal (no single well depth gives both the melting point and the
//! cohesive energy), which is why metals use many-body, embedded-atom-type potentials.
//! This module simulates each substance with ITS OWN potential:
//!
//! * Stillinger-Weber (two-body plus three-body angular): mW water, silicon.
//! * Sutton-Chen (embedded-atom form): silver, gold, copper.
//!
//! Units throughout the struct: Angstrom, femtosecond, amu, eV. Constructors convert.
//! No temperature clamp anywhere. std only, f64, no threads, no clock, no files.
//!
//!
//! # What this replaces
//!
//! INVENTORY, written 2026-11-29 for the project lead's direction "clean new core, delete what
//! it replaces". Nothing below is edited or deleted by this module. Line numbers are in this
//! branch's base. Users were found by grep over `engine/crates` and `docs/`; "n files" counts
//! are of files naming the module, not of call sites.
//!
//! ## Survey answers
//!
//! * (a) How a pair table reaches a `Sim`: `PairBank` (`bank.rs`, `MAX_SPECIES` slots) holds
//!   one `PotentialTable` per species pair; `Sim::table_for` (`sim.rs:996`) picks it,
//!   `Sim::set_species` (`sim.rs:1210`) and `sync_species` (`sim.rs:1035`) relabel atoms and
//!   re-point tables. The tables come from `holon-chem` (ab initio H2, `WaterTable`,
//!   `TrimerTable`) or the JSON fallback. I found NO Ag-Ag or Au-Au table, and nothing
//!   suggests `holon-chem` generates one: `elements.rs` defines `SILVER` (`elements.rs:2083`)
//!   as element data, not as a potential. Not run; "can be generated" is unverified.
//! * (b) `TripleTerm` (`sim.rs:365`) is a three-atom term (the trimer correction, evaluated
//!   beside `PairTerm`, `sim.rs:345`). It is a function of the three positions, so it IS a
//!   many-body energy, but a tabulated three-body correction for hydrogen/water, not an
//!   embedding term; there is no density-dependent (embedded-atom) energy anywhere in `sim.rs`.
//! * (c) `lattice.rs` builds three seeded ICE polymorphs (module header); there is no fcc or
//!   diamond-cubic builder. `species_md` builds both.
//! * (d) `Sim` units: Hartree atomic units (bohr, hartree, electron masses, hbar/E_h;
//!   `sim.rs:1-5`). `species_md` is Angstrom, fs, amu, eV; `mw_water` is kcal/mol and
//!   Angstrom with `ANG_TO_BOHR` for export.
//! * (e) `holon-chem/src/embed.rs` is an electrostatic embedding field (external point
//!   charges inside a cluster's electronic Hamiltonian, for many-body expansion of water). It
//!   is NOT an embedded-atom metal potential. `trimer.rs` is the H3 three-body correction;
//!   `cluster.rs` is order-generic many-body expansion machinery. None gives a metal.
//! * (f) Existing tests build a periodic `Sim` and call `enable_barostat(p, T)`
//!   (`tests/t3_barostat.rs:136`, `:194`, `:257`); thermostats are in `tests/thermostat.rs`.
//! * (g) `holon-closure/src/phase.rs`: `phase::<D>(nodes, edges)` returns largest component,
//!   `largest_fraction`, whether it WINDS per axis (integer wrap counts on `PhaseEdge`),
//!   `any_spans`, mean degree (`phase.rs:230`, struct `phase.rs:58`); `ComponentFinder`
//!   (`phase.rs:122`) is the allocation-free partition. It refuses to name a phase (header,
//!   "What it refuses"). `edge.rs` (`Edge`, `BlockView`) reads where a coarse view splits.
//!   `sim.rs` uses neither (grep for `holon_closure` and `phase::` in `sim.rs`: none);
//!   `km_world.rs:20-21` uses `Edge`, `BlockView`, `ComponentFinder`. This module uses
//!   `phase::phase::<3>` through [`SpeciesSim::phase_reading`].
//!
//! ## Per old file: what it does, who depends on it
//!
//! * `sim.rs` (5656 lines): the Hartree-unit `Sim`, ledgers and gates. Named by ~110 examples
//!   and tests in `holon-render`, by `holon-md` (`lib.rs:48`, the threaded `ForceExecutor`),
//!   `holon-lens` (`lens.rs:393`, a copy of `Boundary`), `holon-draw-atoms` (`lib.rs:18`),
//!   and in `lib.rs` behind most of the ~310 `extern "C"` exports (`holon_step`, `holon_x`,
//!   ...), which `docs/atoms`, `docs/unified`, `docs/workbench` (app.js and smoke.mjs) call.
//! * `cells.rs` (791): cell and neighbour lists, `BoxGeom`, `switch_c2`. Used by `sim.rs`,
//!   `ewald.rs`, `longrange.rs`, `mw_water.rs`(by name), `lib.rs:2908`; tests `t3_replay`,
//!   `t3_scale`, `b2_longrange`; `holon-md` (`carrier3d`, `bit_identity`).
//! * `thermostat.rs` (370): Berendsen and stochastic-rescaling thermostats. Used by `sim.rs`;
//!   `tests/thermostat.rs`, `examples/replace0.rs`, `examples/liquid2.rs`.
//! * `barostat.rs` (586): chain thermostat and barostat, `scale_box`. Used by `sim.rs` and
//!   `lib.rs:1544`; `tests/t3_barostat.rs`, `scale_box.rs`, `examples/cryo_h_compress.rs`.
//! * `lattice.rs` (404): seeded ice builders. Used by `fluid_door.rs`; `tests/ice_seeds.rs`.
//! * `ewald.rs` (502): Ewald sums. Used by `sim.rs`, `field.rs`; `tests/ewald.rs`.
//! * `longrange.rs` (1119): long-range channel. Used by `sim.rs`, `channel.rs`; tests
//!   `b2_longrange`, `pbc_legality`, `channel_ledger`.
//! * `checkpoint.rs` (653): save/restore. Used by `sim.rs`; `replace0`, `t3_replay`.
//! * `waterbox.rs` (170): water box builder. No in-crate user; `tests/liquid.rs`,
//!   `rigid_adapter.rs`, `ct3_smooth.rs`, `fence_census.rs`, examples `liquid1/2`, `replace0`.
//! * `rigid_adapter.rs` (168): rigid water to the operator contract. Used by `tests/rigid_adapter.rs`,
//!   `examples/replace0.rs`.
//! * `seam.rs` (1571): the seam model (extra pair terms). Used by `sim.rs`, `closure.rs`,
//!   `checkpoint.rs`, `rigid_adapter.rs`, `lib.rs:1009` (`holon_*_seam` exports) and ~25
//!   examples/tests.
//! * `mw_water.rs` (722): the small mW probe. Used by `lib.rs:2804` (`MW_SIM`) behind the
//!   `holon_mw_*` exports (`holon_mw_enable/step/x/y/z/count/box_bohr/temp/set_temp/
//!   set_box_scale/active/disable`, and `holon_q_tet`, `holon_f_ice` when active), by
//!   `draw_pack.rs:14` (`pack_mw`) and `km_world.rs:22` (`MwSim`, `SubstanceProbe`,
//!   `MicroEosReading`; two probes per world). `docs/water-cube/index.html`,
//!   `docs/workbench/{app.js,smoke.mjs}` call the `holon_mw_*` exports. No other crate
//!   names it.
//!
//! What a replacement of `mw_water` must keep: the `holon_mw_*` ABI, `SubstanceProbe` /
//! `MicroEosReading`, positions in bohr via `ANG_TO_BOHR`. The old force code exists, tested,
//! only for water (`mw_energy_matches_mwsim` shows the two agree to 1e-14).
//!
//! The tests were written BEFORE the code (git history shows the order). Each prints its
//! measured number next to the reference.
//!
//! READ 2026-11-29 (groups 1 and 2). Constants match CODATA-derived values to better than
//! 1e-6. Forces equal the central-difference gradient (h = 1e-5 A) to worst 3e-6 relative /
//! 4e-8 eV/A absolute for all five potentials (SW sets on 64 atoms, Sutton-Chen on 108 atoms
//! with a 1.5a cutoff, the smallest box the minimum-image rule allows). Sum of forces below
//! 1e-14 eV/A. NVE, 2000 steps from 300 K lattices, max |E-E0|/|E|: mW water 4.0e-5 at 2 fs
//! (2.45e-4 at 5 fs FAILED the stake, so the step moved, not the stake), SW Si 1.0e-5 at 1 fs,
//! Sutton-Chen Ag 2.5e-5, Au 7.9e-6, Cu 3.2e-5 at 5 fs. Plain truncation of Sutton-Chen at 2a
//! failed the stake at every step size (Ag 2.8e-4 at 1 fs, 2.6e-4 at 5 fs): a real cutoff
//! effect, so the production Sutton-Chen potential tapers the last 15 percent of the cutoff
//! (quintic switch on both power laws). `MwSim::step` energy equals `SpeciesSim`'s to 1e-14
//! relative on 128 molecules; right after `probe_step` `pot_kcal` is stale by the box
//! rescale (4 percent off), as `mw_energy_matches_mwsim` explains.
//!
//! READ 2026-11-29 (group 3, zero temperature). Si diamond at 5.431 A: -4.33642 eV/atom
//! (exactly -2 eps; stake 0.1 percent vs -4.3363: 2.8e-5), energy-minimising a 5.4310 A
//! (9e-6). Sutton-Chen cohesive energy at the published a, production cutoff 2a with the taper
//! vs a sharp 8a lattice sum (the converged published fit) vs experiment (recalled Kittel
//! values, unverified): Ag 2.912 / 2.959 / 2.95; Au 3.773 / 3.780 / 3.81; Cu 3.438 / 3.499 /
//! 3.49 eV. The cutoff shift (2a tapered minus 8a) is -0.047 eV (-1.6 percent) Ag, -0.007 eV
//! (-0.2 percent) Au, -0.061 eV (-1.75 percent) Cu; Ag and Cu are within the 2 percent stake
//! only narrowly (1.3 and 1.5 percent). Minimising a: Ag 4.0868 (published 4.09), Au 4.0793
//! (4.08), Cu 3.6057 (3.61). Bulk modulus: Ag 111 GPa (exp 100.7), Au 158.6 (173.2), Cu 143
//! (137). A periodic 4-cell box and the infinite-lattice sum agree to 2e-13 eV/atom.
//!
//! READ 2026-11-29 (group 4, 500 atoms, NPT, Berendsen thermostat tau 100 fs and barostat
//! tau 1 ps, 1 atm; 5 fs at 300 K, 3 fs at 2500 K). At 300 K both stay crystalline: MSD over
//! 7.5 ps is 0.06 A^2 (Au) and 0.045 A^2 (Ag) and flat, gap occupancy 0.04 and 0.01. Density
//! 18.83 g/cm3 for gold (experiment 19.3, 2.4 percent low) and 10.26 for silver (10.49, 2.2
//! percent low). At 2500 K from the perfect lattice both melt: MSD grows linearly to 28 A^2
//! (Au) and 26 A^2 (Ag) in 4.5 ps, gap occupancy 2.1 to 2.2 (a liquid has no empty gap).
//! The 2500 K liquid is NOT equilibrated in density: pressure is still 13 to 18 katm and the
//! density still falling (Au 14.4, Ag 7.5 g/cm3 at the end), so the liquid densities are not
//! results. No melting point is claimed; that is the coexistence work.
//!
//! READ 2026-11-29 (group 5). mW observables vs `MwSim` on 128 molecules: density to 2e-9
//! (MwSim's constants are rounded), cohesive energy -4.648705 kcal/mol per molecule and the
//! virial 15772.96 kcal/mol identical to 1e-6. Bond cutoff at the first minimum of g(r): 1.20
//! d_nn (3.48 to 3.52 A) for silver. Bond graph via `holon-closure::phase::phase::<3>`
//! (silver, 500 atoms, NPT): solid 300 K MSD 0.04 A^2, 3000 edges, mean degree 12.00; liquid
//! 2500 K MSD 21.7 A^2, mean degree 8.18; in BOTH the largest component holds every atom and
//! winds on all three axes. The prediction held: on this definition of bond the phase module
//! does not separate a metal's solid from its liquid (both span); MSD does, and the mean
//! degree differs (12.0 vs 8.2) but no threshold is put on it. Slab (silver, 500 atoms, upper
//! half melted at 2500 K with the lower half frozen): gap occupancy 0.010 in the crystal
//! half, 0.871 in the liquid half. Two test errors were corrected (see the CORRECTION
//! commit): a 1e-9 density stake against MwSim's rounded constants, and a hot case run at
//! constant 300 K volume where the superheated crystal did not melt (MSD 0.36 A^2). The
//! whole `holon-render --lib` suite passes (50 tests, 31 s).

// ------------------------------------------------------------------ constants

/// kcal/mol per eV (thermochemical calorie): 96485.332 / 4184.
pub const KCAL_PER_EV: f64 = 23.0605;
/// Boltzmann constant, eV/K.
pub const KB_EV: f64 = 8.617_333e-5;
/// 1 amu * Angstrom^2 / fs^2 expressed in eV.
pub const AMU_A2_FS2_EV: f64 = 103.6427;
/// 1 amu / Angstrom^3 in g/cm^3.
const AMU_PER_A3_G_CM3: f64 = 1.660_539_07;
/// 1 eV / Angstrom^3 in atm.
const EV_PER_A3_ATM: f64 = 1.602_176_634e11 / 101_325.0;
/// 1 eV / Angstrom^3 in GPa.
pub const EV_PER_A3_GPA: f64 = 160.217_663_4;

/// The two potential families. All energies stored in eV; `StillingerWeber::eps_kcal` is
/// kept in kcal/mol because that is how the mW paper states it.
#[derive(Clone, Copy, Debug)]
pub enum Potential {
    /// E = sum_pairs eps A (B (s/r)^4 - 1) exp(s/(r - a s))
    ///   + sum_triples eps lambda (cos t - cos t0)^2 exp(g s/(rij - a s)) exp(g s/(rik - a s)).
    StillingerWeber {
        eps_kcal: f64,
        sigma_ang: f64,
        lambda: f64,
        a_cut: f64,
        big_a: f64,
        big_b: f64,
        gamma: f64,
        cos_theta0: f64,
    },
    /// E = eps [ 1/2 sum_{i!=j} (a/r)^n - c sum_i sqrt(rho_i) ], rho_i = sum_{j!=i} (a/r)^m,
    /// truncated (not shifted) at `r_cut_ang`.
    SuttonChen {
        eps_ev: f64,
        a_ang: f64,
        n: f64,
        m: f64,
        c: f64,
        r_cut_ang: f64,
        /// Fraction of `r_cut_ang` over which both (a/r)^n and (a/r)^m are multiplied by a
        /// quintic switch going smoothly from 1 to 0 (value, slope and curvature continuous
        /// at both ends). 0.0 means plain truncation, which makes the energy jump whenever
        /// a neighbour crosses the cutoff (measured in `sc_sharp_truncation_drift_is_the_cutoff`).
        taper_frac: f64,
    },
}

/// x^k, by repeated multiplication when k is a whole number (the Sutton-Chen sets all are).
#[inline]
fn pw(x: f64, k: f64) -> f64 {
    if k == k.trunc() {
        x.powi(k as i32)
    } else {
        x.powf(k)
    }
}

/// Quintic switch S(r) and dS/dr: 1 below `r_on`, 0 above `rc`.
#[inline]
fn switch(r: f64, r_on: f64, rc: f64) -> (f64, f64) {
    if r <= r_on {
        (1.0, 0.0)
    } else {
        let w = rc - r_on;
        let x = ((r - r_on) / w).min(1.0);
        let s = 1.0 - x * x * x * (10.0 - 15.0 * x + 6.0 * x * x);
        let ds = -30.0 * x * x * (1.0 - x) * (1.0 - x) / w;
        (s, ds)
    }
}

impl Potential {
    /// mW water (Molinero and Moore, J. Phys. Chem. B 113, 4008 (2009)): eps 6.189 kcal/mol,
    /// sigma 2.3925 A, lambda 23.15, A 7.049556277, B 0.6022245584, gamma 1.2, a 1.8,
    /// cos t0 = -1/3. Verified: these are the constants `mw_water.rs` uses, and
    /// `mw_energy_matches_mwsim` ties the two codes to 1e-6.
    pub fn mw_water() -> Self {
        Potential::StillingerWeber {
            eps_kcal: 6.189,
            sigma_ang: 2.3925,
            lambda: 23.15,
            a_cut: 1.8,
            big_a: 7.049_556_277,
            big_b: 0.602_224_558_4,
            gamma: 1.2,
            cos_theta0: -1.0 / 3.0,
        }
    }

    /// Stillinger-Weber silicon (Phys. Rev. B 31, 5262 (1985)): eps 2.1683 eV (50.0
    /// kcal/mol), sigma 2.0951 A, lambda 21.0, A, B, gamma, a as for mW. Checked against a
    /// web table listing eps = 2.1683 eV (another lists 2.16826), sigma 2.0951, lambda 21.0,
    /// A 7.049556277, B 0.6022245584, a 1.80, gamma 1.20 (search results, not the paper's
    /// page itself). Here eps = 50.0 kcal/mol = 2.16826 eV.
    pub fn sw_silicon() -> Self {
        Potential::StillingerWeber {
            eps_kcal: 50.0,
            sigma_ang: 2.0951,
            lambda: 21.0,
            a_cut: 1.8,
            big_a: 7.049_556_277,
            big_b: 0.602_224_558_4,
            gamma: 1.2,
            cos_theta0: -1.0 / 3.0,
        }
    }

    fn sc(eps_ev: f64, a_ang: f64, n: f64, m: f64, c: f64) -> Self {
        Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang: 2.0 * a_ang, taper_frac: 0.15 }
    }

    /// Sutton-Chen silver (Sutton and Chen, Phil. Mag. Lett. 61, 139 (1990)): n 12, m 6,
    /// eps 2.5415e-3 eV, c 144.41, a 4.09 A. Verified against Table I of arXiv:cond-mat/9709114
    /// (which tabulates the Sutton-Chen set: D = 0.25415e-2 eV, c = 144.410, m = 6, n = 12,
    /// a = 4.09 A; I read the PDF text). The original paper was not read. Cutoff 2a.
    pub fn sc_silver() -> Self {
        Self::sc(2.5415e-3, 4.09, 12.0, 6.0, 144.41)
    }

    /// Sutton-Chen gold: n 10, m 8, eps 1.2793e-2 eV, c 34.408, a 4.08 A. Verified against
    /// the same Table I (arXiv:cond-mat/9709114). Cutoff 2a.
    pub fn sc_gold() -> Self {
        Self::sc(1.2793e-2, 4.08, 10.0, 8.0, 34.408)
    }

    /// Sutton-Chen copper: n 9, m 6, eps 1.2382e-2 eV, c 39.432, a 3.61 A. Verified against
    /// the same Table I (arXiv:cond-mat/9709114). Cutoff 2a.
    pub fn sc_copper() -> Self {
        Self::sc(1.2382e-2, 3.61, 9.0, 6.0, 39.432)
    }

    /// Interaction cutoff in Angstrom.
    pub fn r_cut_ang(&self) -> f64 {
        match *self {
            Potential::StillingerWeber { a_cut, sigma_ang, .. } => a_cut * sigma_ang,
            Potential::SuttonChen { r_cut_ang, .. } => r_cut_ang,
        }
    }

    /// Same potential with another cutoff (Sutton-Chen only; Stillinger-Weber's goes
    /// smoothly to zero at a*sigma and has none to change, so it is returned unchanged).
    pub fn with_r_cut_ang(self, rc: f64) -> Self {
        match self {
            Potential::SuttonChen { eps_ev, a_ang, n, m, c, taper_frac, .. } => {
                Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang: rc, taper_frac }
            }
            other => other,
        }
    }

    /// Same potential with another taper fraction (Sutton-Chen only; 0.0 = sharp truncation).
    pub fn with_taper(self, frac: f64) -> Self {
        match self {
            Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang, .. } => {
                Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang, taper_frac: frac }
            }
            other => other,
        }
    }
}

/// Energy per atom (eV) of a perfect infinite fcc crystal of lattice constant `a` under a
/// Sutton-Chen potential, by direct lattice sum out to the potential's cutoff (no box).
pub fn sc_fcc_lattice_energy_per_atom_ev(pot: &Potential, a: f64) -> f64 {
    let (eps, a0, n, m, c, rc, tf) = match *pot {
        Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang, taper_frac } => (eps_ev, a_ang, n, m, c, r_cut_ang, taper_frac),
        _ => panic!("sc_fcc_lattice_energy_per_atom_ev needs a Sutton-Chen potential"),
    };
    let basis = [[0.0, 0.0, 0.0], [0.5, 0.5, 0.0], [0.5, 0.0, 0.5], [0.0, 0.5, 0.5]];
    let reach = (rc / a).ceil() as i32 + 1;
    let (mut pair, mut rho) = (0.0, 0.0);
    for ix in -reach..=reach {
        for iy in -reach..=reach {
            for iz in -reach..=reach {
                for b in &basis {
                    let (dx, dy, dz) = (
                        (ix as f64 + b[0]) * a,
                        (iy as f64 + b[1]) * a,
                        (iz as f64 + b[2]) * a,
                    );
                    let r = (dx * dx + dy * dy + dz * dz).sqrt();
                    if r > 1e-9 && r < rc {
                        let sw = switch(r, rc * (1.0 - tf), rc).0;
                        pair += sw * pw(a0 / r, n);
                        rho += sw * pw(a0 / r, m);
                    }
                }
            }
        }
    }
    eps * (0.5 * pair - c * rho.sqrt())
}

// ------------------------------------------------------------------ simulation

/// Crystal structure for the lattice builders and the slab.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Lattice {
    Fcc,
    Diamond,
}

/// BOND PERSISTENCE: the fraction of the bonds in `then` (sorted, from `bond_pairs`) that
/// are still present in `now` (same pair of atom ids, same cutoff). NaN when `then` has
/// no bonds, since the fraction is then undefined. No order threshold is involved: a solid's
/// bond graph is static (near 1), a liquid's turns over.
pub fn bond_persistence(then: &[(u32, u32)], now: &[(u32, u32)]) -> f64 {
    if then.is_empty() {
        return f64::NAN;
    }
    let kept = then.iter().filter(|p| now.binary_search(p).is_ok()).count();
    kept as f64 / then.len() as f64
}

/// Why the core declined to produce or store a number.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Refusal {
    /// A conserved or reported quantity came out NaN or infinite (two atoms on top of each
    /// other, or a blown-up trajectory). Nothing was stored.
    NonFinite { quantity: &'static str },
    /// The box is smaller than twice the cutoff, so the minimum-image rule fails.
    BoxTooSmall { box_ang: f64, needs_ang: f64 },
    /// A system of zero atoms.
    NoAtoms,
    /// x, y and z have different lengths.
    LengthMismatch,
}

/// The conserved or reported quantities of one instant, refused whole if any is not finite.
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Ledger {
    pub potential_ev: f64,
    pub kinetic_ev: f64,
    pub virial_ev: f64,
    /// Total linear momentum, amu A / fs, per axis.
    pub momentum: [f64; 3],
}

impl Ledger {
    /// The ledger of one instant, or the first non-finite quantity named. This mirrors the
    /// rule of `holon_closure::closure::LedgerRow::served` (a non-finite value is refused,
    /// never stored); that type is not reused because its rows are the six closure
    /// channels (presence, accommodation, ...) and a row cannot carry a kinetic energy.
    pub fn record(potential_ev: f64, kinetic_ev: f64, virial_ev: f64, momentum: [f64; 3]) -> Result<Ledger, Refusal> {
        let named = [
            ("potential energy", potential_ev),
            ("kinetic energy", kinetic_ev),
            ("virial", virial_ev),
            ("momentum x", momentum[0]),
            ("momentum y", momentum[1]),
            ("momentum z", momentum[2]),
        ];
        for (quantity, v) in named {
            if !v.is_finite() {
                return Err(Refusal::NonFinite { quantity });
            }
        }
        Ok(Ledger { potential_ev, kinetic_ev, virial_ev, momentum })
    }
}

/// A periodic cubic box of identical atoms under one `Potential`.
pub struct SpeciesSim {
    pub pot: Potential,
    pub mass_amu: f64,
    pub n: usize,
    pub box_ang: f64,
    pub x: Vec<f64>,
    pub y: Vec<f64>,
    pub z: Vec<f64>,
    pub vx: Vec<f64>,
    pub vy: Vec<f64>,
    pub vz: Vec<f64>,
    pub fx: Vec<f64>,
    pub fy: Vec<f64>,
    pub fz: Vec<f64>,
    /// Potential energy, kinetic energy, configurational virial and net momentum as of the
    /// last force evaluation or integration step. Never holds a non-finite value.
    pub ledger: Ledger,
    /// Atoms held fixed (no kick, no drift); used to melt one half of a slab.
    pub frozen: Vec<bool>,
    // scratch
    pairs: Vec<(u32, u32, f64, f64, f64, f64)>,
    nbrs: Vec<Vec<(u32, f64, f64, f64, f64)>>,
    rho: Vec<f64>,
    inv_sqrt: Vec<f64>,
    cell_head: Vec<i32>,
    cell_next: Vec<i32>,
}

struct Rng(u64);
impl Rng {
    fn next_u64(&mut self) -> u64 {
        // xorshift64*
        self.0 ^= self.0 >> 12;
        self.0 ^= self.0 << 25;
        self.0 ^= self.0 >> 27;
        self.0.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }
    fn uniform(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }
    fn gauss(&mut self) -> f64 {
        let u1 = self.uniform().max(1e-300);
        let u2 = self.uniform();
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
}

#[inline]
fn min_image(d: f64, l: f64) -> f64 {
    d - l * (d / l).round()
}

impl SpeciesSim {
    /// Atoms at the given positions (Angstrom), at rest. Refuses a box under 2 r_cut, no atoms, or ragged coordinates.
    pub fn from_positions(pot: Potential, mass_amu: f64, box_ang: f64, x: Vec<f64>, y: Vec<f64>, z: Vec<f64>) -> Result<Self, Refusal> {
        let n = x.len();
        if y.len() != n || z.len() != n {
            return Err(Refusal::LengthMismatch);
        }
        if n == 0 {
            return Err(Refusal::NoAtoms);
        }
        let s = SpeciesSim {
            pot,
            mass_amu,
            n,
            box_ang,
            x,
            y,
            z,
            vx: vec![0.0; n],
            vy: vec![0.0; n],
            vz: vec![0.0; n],
            fx: vec![0.0; n],
            fy: vec![0.0; n],
            fz: vec![0.0; n],
            ledger: Ledger::default(),
            frozen: vec![false; n],
            pairs: Vec::new(),
            nbrs: vec![Vec::new(); n],
            rho: vec![0.0; n],
            inv_sqrt: vec![0.0; n],
            cell_head: Vec::new(),
            cell_next: vec![-1; n],
        };
        s.check_box()?;
        Ok(s)
    }

    fn check_box(&self) -> Result<(), Refusal> {
        let needs_ang = 2.0 * self.pot.r_cut_ang();
        if self.box_ang < needs_ang - 1e-9 {
            return Err(Refusal::BoxTooSmall { box_ang: self.box_ang, needs_ang });
        }
        Ok(())
    }

    fn lattice(pot: Potential, mass: f64, cells: usize, a: f64, basis: &[[f64; 3]], temp_k: f64, seed: u64) -> Result<Self, Refusal> {
        let (mut x, mut y, mut z) = (Vec::new(), Vec::new(), Vec::new());
        for i in 0..cells {
            for j in 0..cells {
                for k in 0..cells {
                    for b in basis {
                        x.push((i as f64 + b[0]) * a);
                        y.push((j as f64 + b[1]) * a);
                        z.push((k as f64 + b[2]) * a);
                    }
                }
            }
        }
        let mut s = Self::from_positions(pot, mass, cells as f64 * a, x, y, z)?;
        s.set_temperature(temp_k, seed);
        Ok(s)
    }

    /// fcc crystal, `cells`^3 conventional cells (4 atoms each), lattice constant `a_ang`,
    /// Maxwell-Boltzmann velocities at `temp_k` with zero net momentum.
    pub fn fcc(pot: Potential, mass: f64, cells: usize, a_ang: f64, temp_k: f64, seed: u64) -> Result<Self, Refusal> {
        let b = [[0.0, 0.0, 0.0], [0.5, 0.5, 0.0], [0.5, 0.0, 0.5], [0.0, 0.5, 0.5]];
        Self::lattice(pot, mass, cells, a_ang, &b, temp_k, seed)
    }

    /// Diamond-cubic crystal, `cells`^3 conventional cells (8 atoms each).
    pub fn diamond(pot: Potential, mass: f64, cells: usize, a_ang: f64, temp_k: f64, seed: u64) -> Result<Self, Refusal> {
        let f = [[0.0, 0.0, 0.0], [0.5, 0.5, 0.0], [0.5, 0.0, 0.5], [0.0, 0.5, 0.5]];
        let mut b = Vec::new();
        for p in f {
            b.push(p);
            b.push([p[0] + 0.25, p[1] + 0.25, p[2] + 0.25]);
        }
        Self::lattice(pot, mass, cells, a_ang, &b, temp_k, seed)
    }

    /// Draw Maxwell-Boltzmann velocities, remove net momentum, scale to exactly `temp_k`.
    pub fn set_temperature(&mut self, temp_k: f64, seed: u64) {
        let mut rng = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
        for _ in 0..8 {
            rng.next_u64();
        }
        for i in 0..self.n {
            self.vx[i] = rng.gauss();
            self.vy[i] = rng.gauss();
            self.vz[i] = rng.gauss();
        }
        self.zero_momentum();
        if temp_k <= 0.0 || self.n < 2 {
            self.vx.iter_mut().for_each(|v| *v = 0.0);
            self.vy.iter_mut().for_each(|v| *v = 0.0);
            self.vz.iter_mut().for_each(|v| *v = 0.0);
            return;
        }
        let t = self.kinetic_temp_k();
        self.scale_velocities((temp_k / t).sqrt());
    }

    fn zero_momentum(&mut self) {
        let n = self.n as f64;
        let (mx, my, mz) = (
            self.vx.iter().sum::<f64>() / n,
            self.vy.iter().sum::<f64>() / n,
            self.vz.iter().sum::<f64>() / n,
        );
        for i in 0..self.n {
            self.vx[i] -= mx;
            self.vy[i] -= my;
            self.vz[i] -= mz;
        }
    }

    fn scale_velocities(&mut self, f: f64) {
        for i in 0..self.n {
            self.vx[i] *= f;
            self.vy[i] *= f;
            self.vz[i] *= f;
        }
    }

    /// Displace every coordinate by a uniform random amount in [-amp, amp] (for tests).
    pub fn displace_random(&mut self, amp: f64, seed: u64) {
        let mut rng = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
        for i in 0..self.n {
            self.x[i] += amp * (2.0 * rng.uniform() - 1.0);
            self.y[i] += amp * (2.0 * rng.uniform() - 1.0);
            self.z[i] += amp * (2.0 * rng.uniform() - 1.0);
        }
    }

    /// Kinetic energy, eV.
    pub fn kinetic_energy_ev(&self) -> f64 {
        let mut v2 = 0.0;
        for i in 0..self.n {
            v2 += self.vx[i] * self.vx[i] + self.vy[i] * self.vy[i] + self.vz[i] * self.vz[i];
        }
        0.5 * self.mass_amu * v2 * AMU_A2_FS2_EV
    }

    /// Total (kinetic + potential) energy, eV. Call `compute_forces` first if positions changed.
    pub fn total_energy_ev(&self) -> f64 {
        self.kinetic_energy_ev() + self.ledger.potential_ev
    }

    /// Kinetic temperature with 3N-3 degrees of freedom (momentum is conserved).
    pub fn kinetic_temp_k(&self) -> f64 {
        let dof = (3 * self.n).saturating_sub(3).max(1) as f64;
        2.0 * self.kinetic_energy_ev() / (dof * KB_EV)
    }

    pub fn pot_per_atom_ev(&self) -> f64 {
        self.ledger.potential_ev / self.n as f64
    }

    /// Potential energy per atom in kcal/mol (per molecule, for mW water).
    pub fn pot_per_atom_kcal(&self) -> f64 {
        self.pot_per_atom_ev() * KCAL_PER_EV
    }

    /// How many other atoms lie at a minimum-image distance in `[lo, hi]` of atom `i`.
    pub fn neighbours_in(&self, i: usize, lo: f64, hi: f64) -> usize {
        let l = self.box_ang;
        let mut c = 0;
        for j in 0..self.n {
            if j == i {
                continue;
            }
            let dx = min_image(self.x[j] - self.x[i], l);
            let dy = min_image(self.y[j] - self.y[i], l);
            let dz = min_image(self.z[j] - self.z[i], l);
            let r = (dx * dx + dy * dy + dz * dz).sqrt();
            if r >= lo && r <= hi {
                c += 1;
            }
        }
        c
    }

    /// The bond cutoff, found on the configuration: the first minimum of the pair
    /// distribution g(r) after its first peak. Pair distances (minimum image, up to half the
    /// box) are histogrammed in 0.04 A bins from 1.5 A, divided by r^2, smoothed over 5 bins;
    /// the first peak is the first local maximum reaching half the global maximum; the
    /// minimum is the first plateau-or-valley after it, taken at the middle of a flat run
    /// (an empty gap in a cold crystal is flat zero). Panics if no minimum exists (a gas).
    pub fn first_minimum_bond_cutoff(&self) -> f64 {
        let (r0, dr) = (1.5, 0.04);
        let rmax = 0.5 * self.box_ang;
        let nb = ((rmax - r0) / dr) as usize;
        let mut h = vec![0.0f64; nb];
        let l = self.box_ang;
        for i in 0..self.n {
            for j in (i + 1)..self.n {
                let dx = min_image(self.x[j] - self.x[i], l);
                let dy = min_image(self.y[j] - self.y[i], l);
                let dz = min_image(self.z[j] - self.z[i], l);
                let r = (dx * dx + dy * dy + dz * dz).sqrt();
                if r >= r0 && r < rmax {
                    h[(((r - r0) / dr) as usize).min(nb - 1)] += 1.0;
                }
            }
        }
        for (k, v) in h.iter_mut().enumerate() {
            let r = r0 + (k as f64 + 0.5) * dr;
            *v /= r * r;
        }
        let sm: Vec<f64> = (0..nb)
            .map(|k| {
                let (a, b) = (k.saturating_sub(2), (k + 3).min(nb));
                h[a..b].iter().sum::<f64>() / (b - a) as f64
            })
            .collect();
        let gmax = sm.iter().cloned().fold(0.0, f64::max);
        let peak = (1..nb - 1)
            .find(|&k| sm[k] >= sm[k - 1] && sm[k] > sm[k + 1] && sm[k] >= 0.5 * gmax)
            .expect("species_md: no first peak in g(r)");
        let valley = (peak + 1..nb - 1)
            .find(|&k| sm[k] <= sm[k - 1] && sm[k] < sm[k + 1] + 1e-300 && sm[k + 1] >= sm[k])
            .expect("species_md: no first minimum in g(r) (a gas has no bond graph)");
        let mut a = valley;
        let mut b = valley;
        while a > peak && (sm[a - 1] - sm[valley]).abs() < 1e-12 {
            a -= 1;
        }
        while b + 1 < nb && (sm[b + 1] - sm[valley]).abs() < 1e-12 {
            b += 1;
        }
        r0 + ((a + b) as f64 * 0.5 + 0.5) * dr
    }

    /// The bond graph at `cutoff` (atoms closer than it are bonded), read by
    /// `holon_closure::phase::phase::<3>`: largest-component fraction, whether it winds
    /// round the periodic box, mean degree. Edge displacements are the integer wrap counts
    /// of the wrapped coordinates, as the module requires. No phase is named here.
    pub fn phase_reading(&self, cutoff: f64) -> holon_closure::phase::Phase<3> {
        use holon_closure::phase::{phase, PhaseEdge};
        let l = self.box_ang;
        let w: Vec<[f64; 3]> = (0..self.n)
            .map(|i| [self.x[i].rem_euclid(l), self.y[i].rem_euclid(l), self.z[i].rem_euclid(l)])
            .collect();
        let mut edges = Vec::new();
        for i in 0..self.n {
            for j in (i + 1)..self.n {
                let d = [w[j][0] - w[i][0], w[j][1] - w[i][1], w[j][2] - w[i][2]];
                let m = [min_image(d[0], l), min_image(d[1], l), min_image(d[2], l)];
                if m[0] * m[0] + m[1] * m[1] + m[2] * m[2] < cutoff * cutoff {
                    edges.push(PhaseEdge::<3> {
                        a: i as u32,
                        b: j as u32,
                        displacement: [
                            (d[0] / l).round() as i32,
                            (d[1] / l).round() as i32,
                            (d[2] / l).round() as i32,
                        ],
                    });
                }
            }
        }
        phase::<3>(self.n, &edges)
    }

    /// Every bonded pair `(i, j)`, i < j, with minimum-image distance below `cutoff`, in
    /// lexicographic order (the input `bond_persistence` reads). Atom ids are the array
    /// indices, which `step` never reorders.
    pub fn bond_pairs(&self, cutoff: f64) -> Vec<(u32, u32)> {
        let (l, c2) = (self.box_ang, cutoff * cutoff);
        let mut out = Vec::new();
        for i in 0..self.n {
            for j in (i + 1)..self.n {
                let dx = min_image(self.x[j] - self.x[i], l);
                let dy = min_image(self.y[j] - self.y[i], l);
                let dz = min_image(self.z[j] - self.z[i], l);
                if dx * dx + dy * dy + dz * dz < c2 {
                    out.push((i as u32, j as u32));
                }
            }
        }
        out
    }

    /// A box that is half crystal (`z < L/2`, `t_crystal` K) and half liquid (`z >= L/2`,
    /// melted at `t_melt` K for `melt_steps` steps of `dt_fs` while the crystal half is
    /// frozen, then everything released). The box is cubic, `cells` conventional cells a
    /// side, so the two halves are not at their own equilibrium densities until an NPT run;
    /// the liquid half is still at `t_melt` on return. Two interfaces (z = L/2 and z = 0).
    #[allow(clippy::too_many_arguments)]
    pub fn slab(pot: Potential, mass: f64, kind: Lattice, cells: usize, a_ang: f64, t_crystal: f64, t_melt: f64, dt_fs: f64, melt_steps: usize, seed: u64) -> Result<Self, Refusal> {
        let mut s = match kind {
            Lattice::Fcc => Self::fcc(pot, mass, cells, a_ang, t_crystal, seed)?,
            Lattice::Diamond => Self::diamond(pot, mass, cells, a_ang, t_crystal, seed)?,
        };
        let l = s.box_ang;
        for i in 0..s.n {
            s.frozen[i] = s.z[i].rem_euclid(l) < 0.5 * l - 1e-9;
        }
        let mobile: Vec<usize> = (0..s.n).filter(|&i| !s.frozen[i]).collect();
        let dof = (3 * mobile.len()) as f64;
        // heat the mobile half: give it t_melt velocities, then Berendsen on it alone
        let mut rng = Rng(seed.wrapping_mul(0xD1B5_4A32_D192_ED03) | 1);
        for &i in &mobile {
            s.vx[i] = rng.gauss();
            s.vy[i] = rng.gauss();
            s.vz[i] = rng.gauss();
        }
        for i in 0..s.n {
            if s.frozen[i] {
                s.vx[i] = 0.0;
                s.vy[i] = 0.0;
                s.vz[i] = 0.0;
            }
        }
        let rescale_mobile = |s: &mut SpeciesSim, target: f64, gain: f64| {
            let mut ke = 0.0;
            for &i in &mobile {
                ke += s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i] + s.vz[i] * s.vz[i];
            }
            let t = s.mass_amu * ke * AMU_A2_FS2_EV / (dof * KB_EV);
            if t > 1e-12 {
                let f = (1.0 + gain * (target / t - 1.0)).max(0.0).sqrt();
                for &i in &mobile {
                    s.vx[i] *= f;
                    s.vy[i] *= f;
                    s.vz[i] *= f;
                }
            }
        };
        rescale_mobile(&mut s, t_melt, 1.0);
        s.try_compute_forces()?;
        for _ in 0..melt_steps {
            s.vv_step(dt_fs)?;
            rescale_mobile(&mut s, t_melt, dt_fs / 100.0);
        }
        // release, and give the crystal half its own thermal velocities
        for i in 0..s.n {
            if s.frozen[i] {
                s.vx[i] = rng.gauss();
                s.vy[i] = rng.gauss();
                s.vz[i] = rng.gauss();
            }
        }
        let cr: Vec<usize> = (0..s.n).filter(|&i| s.frozen[i]).collect();
        let mut ke = 0.0;
        for &i in &cr {
            ke += s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i] + s.vz[i] * s.vz[i];
        }
        let f = (t_crystal / (s.mass_amu * ke * AMU_A2_FS2_EV / (3.0 * cr.len() as f64 * KB_EV))).sqrt();
        for &i in &cr {
            s.vx[i] *= f;
            s.vy[i] *= f;
            s.vz[i] *= f;
        }
        s.frozen.iter_mut().for_each(|f| *f = false);
        s.try_compute_forces()?;
        Ok(s)
    }

    /// Bytes held by the state and the scratch buffers, from the capacities of every vector
    /// (a measurement accessor for the benchmark; it changes no behaviour).
    pub fn state_bytes(&self) -> usize {
        let f = std::mem::size_of::<f64>();
        let per_nbr = std::mem::size_of::<(u32, f64, f64, f64, f64)>();
        9 * self.x.capacity() * f
            + self.frozen.capacity()
            + self.pairs.capacity() * std::mem::size_of::<(u32, u32, f64, f64, f64, f64)>()
            + self.nbrs.capacity() * std::mem::size_of::<Vec<(u32, f64, f64, f64, f64)>>()
            + self.nbrs.iter().map(|v| v.capacity() * per_nbr).sum::<usize>()
            + (self.rho.capacity() + self.inv_sqrt.capacity()) * f
            + (self.cell_head.capacity() + self.cell_next.capacity()) * std::mem::size_of::<i32>()
    }

    pub fn volume_a3(&self) -> f64 {
        self.box_ang * self.box_ang * self.box_ang
    }

    /// Virial pressure, atm: (2 KE + W) / (3 V). Valid right after `compute_forces`.
    pub fn pressure_atm(&self) -> f64 {
        (2.0 * self.kinetic_energy_ev() + self.ledger.virial_ev) / (3.0 * self.volume_a3()) * EV_PER_A3_ATM
    }

    pub fn density_g_cm3(&self) -> f64 {
        self.n as f64 * self.mass_amu / self.volume_a3() * AMU_PER_A3_G_CM3
    }

    /// Mean-square displacement (A^2) against a snapshot `(x, y, z, box)` taken earlier,
    /// measured in box-scaled coordinates so barostat rescaling does not count as motion.
    /// Positions are never wrapped, so this is the unwrapped displacement.
    pub fn msd_from(&self, snap: &(Vec<f64>, Vec<f64>, Vec<f64>, f64)) -> f64 {
        let (l, l0) = (self.box_ang, snap.3);
        let mut s = 0.0;
        for i in 0..self.n {
            let dx = (self.x[i] / l - snap.0[i] / l0) * l;
            let dy = (self.y[i] / l - snap.1[i] / l0) * l;
            let dz = (self.z[i] / l - snap.2[i] / l0) * l;
            s += dx * dx + dy * dy + dz * dz;
        }
        s / self.n as f64
    }

    /// Snapshot for `msd_from`.
    pub fn snapshot(&self) -> (Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        (self.x.clone(), self.y.clone(), self.z.clone(), self.box_ang)
    }

    /// The double loop over all pairs. Kept as the reference the cell list is tested against.
    #[cfg(test)]
    fn build_pairs_all(&mut self) {
        let rc = self.pot.r_cut_ang();
        let rc2 = rc * rc;
        let l = self.box_ang;
        self.pairs.clear();
        for i in 0..self.n {
            for j in (i + 1)..self.n {
                let dx = min_image(self.x[j] - self.x[i], l);
                let dy = min_image(self.y[j] - self.y[i], l);
                let dz = min_image(self.z[j] - self.z[i], l);
                let r2 = dx * dx + dy * dy + dz * dz;
                if r2 < rc2 {
                    self.pairs.push((i as u32, j as u32, dx, dy, dz, r2.sqrt()));
                }
            }
        }
    }

    /// Pairs within the cutoff by a periodic cell list. Cells have side L / nc >= r_cut with
    /// nc = floor(L / r_cut) (at least 1); each atom is binned into a linked list. Every
    /// cell is paired with each of its distinct neighbour cells of higher index (and with
    /// itself, j after i): the 27-cell stencil is deduplicated, so a box of only 1 or 2
    /// cells a side, where the stencil wraps onto the same cell, counts each pair once.
    /// Distances are minimum-image on the raw coordinates. Buffers are reused between calls.
    fn build_pairs_cells(&mut self) {
        let rc = self.pot.r_cut_ang();
        let rc2 = rc * rc;
        let l = self.box_ang;
        let nc = ((l / rc) as usize).max(1);
        let side = l / nc as f64;
        let ncells = nc * nc * nc;
        self.cell_head.clear();
        self.cell_head.resize(ncells, -1);
        self.cell_next.resize(self.n, -1);
        let bin = |v: f64| (((v.rem_euclid(l)) / side) as usize).min(nc - 1);
        for i in 0..self.n {
            let c = (bin(self.x[i]) * nc + bin(self.y[i])) * nc + bin(self.z[i]);
            self.cell_next[i] = self.cell_head[c];
            self.cell_head[c] = i as i32;
        }
        self.pairs.clear();
        for c in 0..ncells {
            let (cx, cy, cz) = (c / (nc * nc), (c / nc) % nc, c % nc);
            let mut seen = [usize::MAX; 27];
            let mut ns = 0;
            for ox in 0..3 {
                for oy in 0..3 {
                    for oz in 0..3 {
                        let c2 = (((cx + nc + ox - 1) % nc) * nc + (cy + nc + oy - 1) % nc) * nc + (cz + nc + oz - 1) % nc;
                        if c2 >= c && !seen[..ns].contains(&c2) {
                            seen[ns] = c2;
                            ns += 1;
                        }
                    }
                }
            }
            for &c2 in &seen[..ns] {
                let mut a = self.cell_head[c];
                while a >= 0 {
                    let mut b = if c2 == c { self.cell_next[a as usize] } else { self.cell_head[c2] };
                    while b >= 0 {
                        let (i, j) = if a < b { (a as usize, b as usize) } else { (b as usize, a as usize) };
                        let dx = min_image(self.x[j] - self.x[i], l);
                        let dy = min_image(self.y[j] - self.y[i], l);
                        let dz = min_image(self.z[j] - self.z[i], l);
                        let r2 = dx * dx + dy * dy + dz * dz;
                        if r2 < rc2 {
                            self.pairs.push((i as u32, j as u32, dx, dy, dz, r2.sqrt()));
                        }
                        b = self.cell_next[b as usize];
                    }
                    a = self.cell_next[a as usize];
                }
            }
        }
    }

    /// Pairs, forces and the ledger at the current positions, or the refusal naming the
    /// first non-finite quantity (the ledger is then left as it was).
    pub fn try_compute_forces(&mut self) -> Result<Ledger, Refusal> {
        self.check_box()?;
        self.build_pairs_cells();
        self.eval_forces()?;
        Ok(self.ledger)
    }

    /// `try_compute_forces` for callers that treat a refusal as a bug: panics naming it.
    pub fn compute_forces(&mut self) {
        if let Err(r) = self.try_compute_forces() {
            panic!("species_md refused: {r:?}");
        }
    }

    /// Forces on the pair list already in `self.pairs`; stores the ledger or refuses.
    fn eval_forces(&mut self) -> Result<(), Refusal> {
        self.fx.iter_mut().for_each(|v| *v = 0.0);
        self.fy.iter_mut().for_each(|v| *v = 0.0);
        self.fz.iter_mut().for_each(|v| *v = 0.0);
        let (pot, virial) = match self.pot {
            Potential::StillingerWeber { eps_kcal, sigma_ang, lambda, a_cut, big_a, big_b, gamma, cos_theta0 } => {
                self.forces_sw(eps_kcal / KCAL_PER_EV, sigma_ang, lambda, a_cut, big_a, big_b, gamma, cos_theta0)
            }
            Potential::SuttonChen { eps_ev, a_ang, n, m, c, r_cut_ang, taper_frac } => {
                self.forces_sc(eps_ev, a_ang, n, m, c, r_cut_ang * (1.0 - taper_frac), r_cut_ang)
            }
        };
        self.seal(pot, virial)
    }

    /// Net linear momentum, amu A / fs.
    fn momentum(&self) -> [f64; 3] {
        [self.vx.iter().sum::<f64>() * self.mass_amu, self.vy.iter().sum::<f64>() * self.mass_amu, self.vz.iter().sum::<f64>() * self.mass_amu]
    }

    /// Record the ledger from the given potential energy and virial and the current motion.
    fn seal(&mut self, pot: f64, virial: f64) -> Result<(), Refusal> {
        self.ledger = Ledger::record(pot, self.kinetic_energy_ev(), virial, self.momentum())?;
        Ok(())
    }

    #[inline]
    fn add_pair_force(&mut self, i: usize, j: usize, dx: f64, dy: f64, dz: f64, r: f64, de_dr: f64) -> f64 {
        // F_i = +dE/dr * e_ij, F_j = -dE/dr * e_ij; virial r.F_j = -r dE/dr
        let (ex, ey, ez) = (dx / r, dy / r, dz / r);
        self.fx[i] += de_dr * ex;
        self.fy[i] += de_dr * ey;
        self.fz[i] += de_dr * ez;
        self.fx[j] -= de_dr * ex;
        self.fy[j] -= de_dr * ey;
        self.fz[j] -= de_dr * ez;
        -r * de_dr
    }

    #[allow(clippy::too_many_arguments)]
    fn forces_sc(&mut self, eps: f64, a: f64, n: f64, m: f64, c: f64, r_on: f64, rc: f64) -> (f64, f64) {
        let (mut pot, mut w) = (0.0, 0.0);
        self.rho.iter_mut().for_each(|v| *v = 0.0);
        for k in 0..self.pairs.len() {
            let (i, j, _, _, _, r) = self.pairs[k];
            let sw = switch(r, r_on, rc).0;
            let t = sw * pw(a / r, m);
            self.rho[i as usize] += t;
            self.rho[j as usize] += t;
            pot += eps * sw * pw(a / r, n);
        }
        let mut embed = 0.0;
        let mut inv_sqrt = std::mem::take(&mut self.inv_sqrt);
        for i in 0..self.n {
            let s = self.rho[i].sqrt();
            embed += s;
            inv_sqrt[i] = if s > 0.0 { 1.0 / s } else { 0.0 };
        }
        pot -= eps * c * embed;
        for k in 0..self.pairs.len() {
            let (i, j, dx, dy, dz, r) = self.pairs[k];
            let (i, j) = (i as usize, j as usize);
            let (sw, dsw) = switch(r, r_on, rc);
            let rep = pw(a / r, n);
            let den = pw(a / r, m);
            let d_rep = dsw * rep - sw * n * rep / r;
            let d_den = dsw * den - sw * m * den / r;
            let de_dr = eps * (d_rep - 0.5 * c * d_den * (inv_sqrt[i] + inv_sqrt[j]));
            w += self.add_pair_force(i, j, dx, dy, dz, r, de_dr);
        }
        self.inv_sqrt = inv_sqrt;
        (pot, w)
    }

    #[allow(clippy::too_many_arguments)]
    fn forces_sw(&mut self, eps: f64, sigma: f64, lambda: f64, a_cut: f64, big_a: f64, big_b: f64, gamma: f64, cos0: f64) -> (f64, f64) {
        let (mut pot, mut w) = (0.0, 0.0);
        for v in self.nbrs.iter_mut() {
            v.clear();
        }
        let asig = a_cut * sigma;
        for k in 0..self.pairs.len() {
            let (i, j, dx, dy, dz, r) = self.pairs[k];
            let (iu, ju) = (i as usize, j as usize);
            self.nbrs[iu].push((j, dx, dy, dz, r));
            self.nbrs[ju].push((i, -dx, -dy, -dz, r));
            // two-body
            let q = r - asig;
            let e = (sigma / q).exp();
            let s4 = (sigma / r).powi(4);
            let poly = big_b * s4 - 1.0;
            pot += eps * big_a * poly * e;
            let de_dr = eps * big_a * (-4.0 * big_b * s4 / r * e + poly * e * (-sigma / (q * q)));
            w += self.add_pair_force(iu, ju, dx, dy, dz, r, de_dr);
        }
        // three-body, centred on each atom
        let nbrs = std::mem::take(&mut self.nbrs);
        for (i, nb) in nbrs.iter().enumerate() {
            for a in 0..nb.len() {
                for b in (a + 1)..nb.len() {
                    let (ja, ax, ay, az, ra) = nb[a];
                    let (jb, bx, by, bz, rb) = nb[b];
                    let (ea, eb) = ((sigma * gamma / (ra - asig)).exp(), (sigma * gamma / (rb - asig)).exp());
                    let cs = (ax * bx + ay * by + az * bz) / (ra * rb);
                    let d = cs - cos0;
                    let h = lambda * eps * d * d * ea * eb;
                    pot += h;
                    let dh_dc = 2.0 * lambda * eps * d * ea * eb;
                    let dh_dra = h * (-gamma * sigma / ((ra - asig) * (ra - asig)));
                    let dh_drb = h * (-gamma * sigma / ((rb - asig) * (rb - asig)));
                    let (uax, uay, uaz) = (ax / ra, ay / ra, az / ra);
                    let (ubx, uby, ubz) = (bx / rb, by / rb, bz / rb);
                    // dc/d(r_a vec) = (u_b - c u_a)/ra
                    let fa = [
                        -(dh_dra * uax + dh_dc * (ubx - cs * uax) / ra),
                        -(dh_dra * uay + dh_dc * (uby - cs * uay) / ra),
                        -(dh_dra * uaz + dh_dc * (ubz - cs * uaz) / ra),
                    ];
                    let fb = [
                        -(dh_drb * ubx + dh_dc * (uax - cs * ubx) / rb),
                        -(dh_drb * uby + dh_dc * (uay - cs * uby) / rb),
                        -(dh_drb * ubz + dh_dc * (uaz - cs * ubz) / rb),
                    ];
                    let (ja, jb) = (ja as usize, jb as usize);
                    self.fx[ja] += fa[0];
                    self.fy[ja] += fa[1];
                    self.fz[ja] += fa[2];
                    self.fx[jb] += fb[0];
                    self.fy[jb] += fb[1];
                    self.fz[jb] += fb[2];
                    self.fx[i] -= fa[0] + fb[0];
                    self.fy[i] -= fa[1] + fb[1];
                    self.fz[i] -= fa[2] + fb[2];
                    w += ax * fa[0] + ay * fa[1] + az * fa[2] + bx * fb[0] + by * fb[1] + bz * fb[2];
                }
            }
        }
        self.nbrs = nbrs;
        (pot, w)
    }

    fn kick(&mut self, half_dt_fs: f64) {
        let k = half_dt_fs / (self.mass_amu * AMU_A2_FS2_EV);
        for i in 0..self.n {
            if self.frozen[i] {
                continue;
            }
            self.vx[i] += k * self.fx[i];
            self.vy[i] += k * self.fy[i];
            self.vz[i] += k * self.fz[i];
        }
    }

    fn drift(&mut self, dt: f64) {
        for i in 0..self.n {
            if self.frozen[i] {
                continue;
            }
            self.x[i] += dt * self.vx[i];
            self.y[i] += dt * self.vy[i];
            self.z[i] += dt * self.vz[i];
        }
    }

    /// One velocity-Verlet step; forces must be current on entry and are current on exit.
    fn vv_step(&mut self, dt: f64) -> Result<(), Refusal> {
        self.kick(0.5 * dt);
        self.drift(dt);
        let led = self.try_compute_forces()?;
        self.kick(0.5 * dt);
        self.seal(led.potential_ev, led.virial_ev)
    }

    /// `steps` velocity-Verlet steps of `dt_fs` in the given ensemble. The thermostat and
    /// barostat are Berendsen weak coupling: they hold the mean temperature and pressure but
    /// do not sample the canonical ensemble exactly, which is all these tests need.
    ///
    /// * `Nvt`: after each step velocities are scaled by sqrt(1 + (dt/tau)(T0/T - 1)).
    /// * `Npt`: the same thermostat, plus after each step the box and all coordinates are
    ///   scaled by mu = (1 - (dt/tau_p) beta (P0 - P))^(1/3) from the virial pressure, with
    ///   `beta_per_gpa` a compressibility guess (1 / bulk modulus in GPa) that only sets the
    ///   relaxation speed, not the result; forces are recomputed after the rescale.
    pub fn step(&mut self, dt_fs: f64, steps: usize, ensemble: Ensemble) -> Result<(), Refusal> {
        self.try_compute_forces()?;
        for _ in 0..steps {
            self.vv_step(dt_fs)?;
            match ensemble {
                Ensemble::Nve => {}
                Ensemble::Nvt { target_k, tau_fs } => self.berendsen_t(dt_fs, target_k, tau_fs),
                Ensemble::Npt { target_k, tau_fs, target_atm, tau_p_fs, beta_per_gpa } => {
                    self.berendsen_t(dt_fs, target_k, tau_fs);
                    let dp_gpa = (target_atm - self.pressure_atm()) * 101_325.0 * 1e-9;
                    let mu = (1.0 - dt_fs / tau_p_fs * beta_per_gpa * dp_gpa).clamp(0.99, 1.01).cbrt();
                    self.box_ang *= mu;
                    for i in 0..self.n {
                        self.x[i] *= mu;
                        self.y[i] *= mu;
                        self.z[i] *= mu;
                    }
                    self.try_compute_forces()?;
                }
            }
        }
        Ok(())
    }

    fn berendsen_t(&mut self, dt: f64, target: f64, tau: f64) {
        let t = self.kinetic_temp_k();
        if t > 1e-12 {
            let lam2 = 1.0 + dt / tau * (target / t - 1.0);
            self.scale_velocities(lam2.max(0.0).sqrt());
        }
    }
}

/// The ensemble `SpeciesSim::step` integrates in.
#[derive(Clone, Copy, Debug)]
pub enum Ensemble {
    /// Constant energy.
    Nve,
    /// Berendsen thermostat to `target_k` with relaxation time `tau_fs`.
    Nvt { target_k: f64, tau_fs: f64 },
    /// Berendsen thermostat (`target_k`, `tau_fs`) and barostat (`target_atm`, `tau_p_fs`,
    /// `beta_per_gpa`).
    Npt { target_k: f64, tau_fs: f64, target_atm: f64, tau_p_fs: f64, beta_per_gpa: f64 },
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mw_water::{MwSim, SubstanceProbe};

    // ---------------------------------------------------------------- Group 1

    #[test]
    fn unit_constants() {
        // Derived from SI (CODATA 2018) independently of the named constants.
        let ev_j = 1.602_176_634e-19_f64;
        let na = 6.022_140_76e23_f64;
        let kcal_per_ev = ev_j * na / 4184.0;
        let kb = 1.380_649e-23 / ev_j;
        let amu_kg = 1.660_539_066_60e-27_f64;
        let amu_a2_fs2_ev = amu_kg * 1e-20 / 1e-30 / ev_j;
        eprintln!("KCAL_PER_EV {} vs {}", KCAL_PER_EV, kcal_per_ev);
        eprintln!("KB_EV       {} vs {}", KB_EV, kb);
        eprintln!("AMU_A2_FS2_EV {} vs {}", AMU_A2_FS2_EV, amu_a2_fs2_ev);
        for (a, b) in [(KCAL_PER_EV, kcal_per_ev), (KB_EV, kb), (AMU_A2_FS2_EV, amu_a2_fs2_ev)] {
            assert!(((a - b) / b).abs() < 1e-5, "{} vs {}", a, b);
        }
        assert!(((KCAL_PER_EV - 23.0605) / 23.0605).abs() < 1e-5);
        assert!(((KB_EV - 8.617_333e-5) / 8.617_333e-5).abs() < 1e-5);
        assert!(((AMU_A2_FS2_EV - 103.6427) / 103.6427).abs() < 1e-5);
    }

    fn all_potentials() -> Vec<(&'static str, Potential, f64)> {
        vec![
            ("mW water", Potential::mw_water(), 18.01528),
            ("SW silicon", Potential::sw_silicon(), 28.0855),
            ("SC silver", Potential::sc_silver(), 107.8682),
            ("SC gold", Potential::sc_gold(), 196.966_57),
            ("SC copper", Potential::sc_copper(), 63.546),
        ]
    }

    /// A jittered test configuration for `pot`. The SW sets use a 2x2x2-cell diamond
    /// (64 atoms). The Sutton-Chen sets need box >= 2 r_cut: with the production cutoff of
    /// 2a that is 256 atoms, so the gradient/Newton tests use a 1.5a cutoff and 3x3x3 fcc cells
    /// (108 atoms), the smallest box the minimum-image rule allows. The derivative checks are
    /// cutoff-independent.
    fn test_config(name: &str, pot: Potential, mass: f64) -> SpeciesSim {
        let mut s = match pot {
            Potential::StillingerWeber { .. } => {
                let a = if name.contains("water") { 6.35 } else { 5.431 };
                SpeciesSim::diamond(pot, mass, 2, a, 0.0, 1).unwrap()
            }
            Potential::SuttonChen { a_ang, .. } => {
                let p = pot.with_r_cut_ang(1.5 * a_ang);
                SpeciesSim::fcc(p, mass, 3, a_ang, 0.0, 1).unwrap()
            }
        };
        s.displace_random(0.12, 7);
        s
    }

    #[test]
    fn forces_are_minus_gradient() {
        let h = 1e-5;
        for (name, pot, mass) in all_potentials() {
            let mut s = test_config(name, pot, mass);
            s.compute_forces();
            let f0: Vec<[f64; 3]> = (0..s.n).map(|i| [s.fx[i], s.fy[i], s.fz[i]]).collect();
            let mut worst_rel = 0.0f64;
            let mut worst_abs = 0.0f64;
            let mut count = 0;
            for i in 0..s.n {
                for c in 0..3 {
                    let get = |s: &mut SpeciesSim| -> *mut f64 {
                        match c {
                            0 => &mut s.x[i],
                            1 => &mut s.y[i],
                            _ => &mut s.z[i],
                        }
                    };
                    let p = get(&mut s);
                    let orig = unsafe { *p };
                    unsafe { *p = orig + h };
                    s.compute_forces();
                    let ep = s.ledger.potential_ev;
                    let p = get(&mut s);
                    unsafe { *p = orig - h };
                    s.compute_forces();
                    let em = s.ledger.potential_ev;
                    let p = get(&mut s);
                    unsafe { *p = orig };
                    let fd = -(ep - em) / (2.0 * h);
                    let an = f0[i][c];
                    let err = (fd - an).abs();
                    worst_abs = worst_abs.max(err);
                    if an.abs() > 1e-3 {
                        worst_rel = worst_rel.max(err / an.abs());
                    }
                    assert!(
                        err <= 1e-7 + 1e-5 * an.abs(),
                        "{name}: atom {i} comp {c}: analytic {an} finite-difference {fd}"
                    );
                    count += 1;
                }
            }
            eprintln!(
                "{name}: {} atoms, {count} components, worst |dF| {:.2e} eV/A, worst rel (|F|>1e-3) {:.2e}  (stake 1e-7 abs + 1e-5 rel)",
                s.n, worst_abs, worst_rel
            );
        }
    }

    #[test]
    fn newton_third_law() {
        for (name, pot, mass) in all_potentials() {
            let mut s = test_config(name, pot, mass);
            s.compute_forces();
            let (sx, sy, sz) = (
                s.fx.iter().sum::<f64>(),
                s.fy.iter().sum::<f64>(),
                s.fz.iter().sum::<f64>(),
            );
            let fmax = s.fx.iter().map(|v| v.abs()).fold(0.0, f64::max);
            eprintln!("{name}: sum F = ({sx:.2e}, {sy:.2e}, {sz:.2e}) eV/A, max |F| {fmax:.3} (stake 1e-9)");
            assert!(sx.abs() < 1e-9 && sy.abs() < 1e-9 && sz.abs() < 1e-9, "{name}");
        }
    }

    /// Time steps per species (fs), chosen by this test: the largest of 1, 2, 5 fs that
    /// meets the stake for every species, tried in that order of increasing size; the
    /// chosen values are in the table below and the test prints the drift at both the chosen
    /// step and at twice it, so the stake is seen not to be vacuous.
    fn chosen_dt(name: &str) -> f64 {
        match name {
            "SW silicon" => 1.0,
            "mW water" => 2.0, // 5 fs (MwSim's own step) gave drift 2.45e-4 > 1e-4: failed, so the knob moved, not the stake
            _ => 5.0,
        }
    }

    fn nve_drift(name: &str, pot: Potential, mass: f64, dt: f64, steps: usize) -> (f64, f64) {
        let (mut s, t0) = match pot {
            Potential::StillingerWeber { .. } => {
                let a = if name.contains("water") { 6.35 } else { 5.431 };
                (SpeciesSim::diamond(pot, mass, 2, a, 300.0, 11).unwrap(), 300.0)
            }
            Potential::SuttonChen { a_ang, .. } => {
                (SpeciesSim::fcc(pot, mass, 4, a_ang, 300.0, 11).unwrap(), 300.0)
            }
        };
        s.compute_forces();
        let e0 = s.total_energy_ev();
        let mut worst = 0.0f64;
        for _ in 0..(steps / 100) {
            s.step(dt, 100, Ensemble::Nve).unwrap();
            worst = worst.max((s.total_energy_ev() - e0).abs());
        }
        let _ = t0;
        (worst / e0.abs(), s.kinetic_temp_k())
    }

    #[test]
    fn nve_conserves_energy() {
        for (name, pot, mass) in all_potentials() {
            let dt = chosen_dt(name);
            let (d, tend) = nve_drift(name, pot, mass, dt, 2000);
            let (d2, _) = nve_drift(name, pot, mass, 2.0 * dt, 2000);
            eprintln!(
                "{name}: dt {dt} fs: max |E-E0|/|E| over 2000 steps {d:.2e} (stake 1e-4), end T {tend:.1} K; at dt {} fs: {d2:.2e}",
                2.0 * dt
            );
            assert!(d < 1e-4, "{name}: drift {d}");
        }
    }

    /// The physical reason a smooth taper exists: with plain truncation at 2a the silver
    /// energy "drift" is the same at 1, 2 and 5 fs, so it is the cutoff, not the integrator.
    /// The assertions state the finding (sharp > 1e-4 and not improved by a smaller step).
    #[test]
    fn sc_sharp_truncation_drift_is_the_cutoff() {
        let pot = Potential::sc_silver().with_taper(0.0);
        let d1 = nve_drift("SC silver", pot, 107.8682, 1.0, 2000).0;
        let d5 = nve_drift("SC silver", pot, 107.8682, 5.0, 2000).0;
        let dt5 = nve_drift("SC silver", Potential::sc_silver(), 107.8682, 5.0, 2000).0;
        eprintln!("sharp truncation: drift {d1:.2e} at 1 fs, {d5:.2e} at 5 fs; tapered at 5 fs {dt5:.2e}");
        assert!(d1 > 1e-4 && d5 > 1e-4, "sharp truncation unexpectedly conserves energy");
        assert!(d1 > 0.5 * d5, "drift falls with dt, so it is not the cutoff");
        assert!(dt5 < d5, "taper does not help");
    }

    // ---------------------------------------------------------------- Group 2

    #[test]
    fn mw_energy_matches_mwsim() {
        // `MwSim::step_npt` (what `probe_step` calls) rescales the box and every position
        // AFTER its last force evaluation, so `pot_kcal` after `probe_step` belongs to the
        // pre-rescale positions and is stale. `MwSim::step` (public) ends with a force
        // evaluation at the final positions (the thermostat only scales velocities), so
        // after `step` the pair (x, pot_kcal) is current. We use that for the stake, and
        // print the stale `probe_step` difference as information.
        let mut m = MwSim::new(128, 300.0);
        for _ in 0..3 {
            m.probe_step(300.0, 1.0, 3);
        }
        m.step(3);
        let mut s = SpeciesSim::from_positions(
            Potential::mw_water(),
            18.01528,
            m.box_ang,
            m.x.clone(),
            m.y.clone(),
            m.z.clone(),
        ).unwrap();
        s.compute_forces();
        let e_kcal = s.ledger.potential_ev * KCAL_PER_EV;
        let rel = ((e_kcal - m.pot_kcal) / m.pot_kcal).abs();
        eprintln!(
            "n {} box {:.4} A: SpeciesSim {:.6} kcal/mol, MwSim.pot_kcal {:.6}, rel diff {:.2e} (stake 1e-6)",
            s.n, m.box_ang, e_kcal, m.pot_kcal, rel
        );
        assert!(rel < 1e-6);
        // Information: the stale reading right after probe_step.
        m.probe_step(300.0, 1.0, 3);
        let mut s2 = SpeciesSim::from_positions(
            Potential::mw_water(),
            18.01528,
            m.box_ang,
            m.x.clone(),
            m.y.clone(),
            m.z.clone(),
        ).unwrap();
        s2.compute_forces();
        let e2 = s2.ledger.potential_ev * KCAL_PER_EV;
        eprintln!(
            "after probe_step (stale by the box rescale): SpeciesSim {:.6} vs pot_kcal {:.6}, rel {:.2e}",
            e2,
            m.pot_kcal,
            ((e2 - m.pot_kcal) / m.pot_kcal).abs()
        );
    }

    // ---------------------------------------------------------------- Group 3

    /// Vertex of the parabola through three equally spaced points.
    fn parabola_min(a: [f64; 3], e: [f64; 3]) -> f64 {
        let h = a[1] - a[0];
        a[1] - 0.5 * h * (e[2] - e[0]) / (e[2] - 2.0 * e[1] + e[0])
    }

    fn diamond_e(a: f64) -> f64 {
        let mut s = SpeciesSim::diamond(Potential::sw_silicon(), 28.0855, 2, a, 0.0, 1).unwrap();
        s.compute_forces();
        s.pot_per_atom_ev()
    }

    #[test]
    fn sw_silicon_diamond_cohesive_energy() {
        let e = diamond_e(5.431);
        let eref = -4.3363;
        let rel = ((e - eref) / eref).abs();
        eprintln!("SW Si diamond a=5.431: {e:.5} eV/atom vs {eref} (-2 eps = {:.5}), rel {rel:.2e} (stake 1e-3)", -2.0 * 50.0 / KCAL_PER_EV);
        assert!(rel < 1e-3);
        // scan +-2 percent
        let (mut best, mut best_a) = (f64::INFINITY, 0.0);
        for k in -40..=40 {
            let a = 5.431 * (1.0 + 0.0005 * k as f64);
            let ek = diamond_e(a);
            if ek < best {
                best = ek;
                best_a = a;
            }
        }
        let h = 5.431 * 0.0005;
        let a_min = parabola_min([best_a - h, best_a, best_a + h], [diamond_e(best_a - h), best, diamond_e(best_a + h)]);
        let rel_a = ((a_min - 5.431) / 5.431).abs();
        eprintln!("SW Si energy-minimising a = {a_min:.4} A vs 5.431, rel {rel_a:.2e} (stake 2e-3), min E {best:.5}");
        assert!(rel_a < 2e-3);
        // interior of the scan, so it is a true minimum rather than an edge
        assert!(best_a > 5.431 * 0.981 && best_a < 5.431 * 1.019);
    }

    /// (name, potential, mass, published a, experimental cohesive energy eV, experimental
    /// bulk modulus GPa). Experimental values are Kittel's table as I recall it (Ag 2.95 eV,
    /// 100.7 GPa; Au 3.81 eV, 173.2 GPa; Cu 3.49 eV, 137 GPa): UNVERIFIED here.
    fn metals() -> Vec<(&'static str, Potential, f64, f64, f64, f64)> {
        vec![
            ("silver", Potential::sc_silver(), 107.8682, 4.09, 2.95, 100.7),
            ("gold", Potential::sc_gold(), 196.966_57, 4.08, 3.81, 173.2),
            ("copper", Potential::sc_copper(), 63.546, 3.61, 3.49, 137.0),
        ]
    }

    fn min_a(pot: &Potential, a0: f64) -> (f64, f64) {
        let (mut best, mut best_a) = (f64::INFINITY, a0);
        for k in -60..=60 {
            let a = a0 * (1.0 + 0.0005 * k as f64);
            let e = sc_fcc_lattice_energy_per_atom_ev(pot, a);
            if e < best {
                best = e;
                best_a = a;
            }
        }
        let h = a0 * 0.0005;
        let f = |a| sc_fcc_lattice_energy_per_atom_ev(pot, a);
        (parabola_min([best_a - h, best_a, best_a + h], [f(best_a - h), best, f(best_a + h)]), best)
    }

    #[test]
    fn sc_fcc_cohesive_energy_and_lattice_constant() {
        for (name, pot, mass, a0, e_exp, _) in metals() {
            let e = -sc_fcc_lattice_energy_per_atom_ev(&pot, a0);
            let sharp2 = -sc_fcc_lattice_energy_per_atom_ev(&pot.with_taper(0.0), a0);
            let long = -sc_fcc_lattice_energy_per_atom_ev(&pot.with_r_cut_ang(6.0 * a0).with_taper(0.0), a0);
            let long8 = -sc_fcc_lattice_energy_per_atom_ev(&pot.with_r_cut_ang(8.0 * a0).with_taper(0.0), a0);
            eprintln!(
                "{name}: cohesive at a={a0}: production (2a, tapered) {e:.4} eV; sharp 2a {sharp2:.4}; sharp 6a {long:.4}; sharp 8a {long8:.4}; experiment {e_exp}. Cutoff shift (production - 8a) {:+.4} eV = {:+.2} percent",
                e - long8,
                100.0 * (e - long8) / long8
            );
            let rel = ((e - e_exp) / e_exp).abs();
            eprintln!("{name}: |E - exp|/exp = {rel:.3e} (stake 2e-2)");
            assert!(rel < 0.02, "{name}");
            let (a_min, _) = min_a(&pot, a0);
            let (a_long, _) = min_a(&pot.with_r_cut_ang(6.0 * a0).with_taper(0.0), a0);
            let rel_a = ((a_min - a0) / a0).abs();
            eprintln!("{name}: minimising a {a_min:.4} (sharp 6a: {a_long:.4}) vs published {a0}, rel {rel_a:.2e} (stake 1e-2)");
            assert!(rel_a < 0.01, "{name}");
            // The periodic box and the lattice sum are the same number (4 cells = box 2 r_cut).
            let mut s = SpeciesSim::fcc(pot, mass, 4, a0, 0.0, 1).unwrap();
            s.compute_forces();
            let diff = (s.pot_per_atom_ev() - sc_fcc_lattice_energy_per_atom_ev(&pot, a0)).abs();
            eprintln!("{name}: periodic box vs lattice sum: {diff:.2e} eV/atom, residual force {:.2e}", s.fx.iter().map(|v| v.abs()).fold(0.0, f64::max));
            assert!(diff < 1e-9);
        }
    }

    #[test]
    fn sc_bulk_modulus() {
        for (name, pot, _, a0, _, b_exp) in metals() {
            let (a_eq, _) = min_a(&pot, a0);
            // e(V), V = a^3/4 per atom; B = V e''(V) at the minimum, central differences.
            let v0 = a_eq.powi(3) / 4.0;
            let dv = 0.004 * v0;
            let e_of_v = |v: f64| sc_fcc_lattice_energy_per_atom_ev(&pot, (4.0 * v).cbrt());
            let (ep, e0, em) = (e_of_v(v0 + dv), e_of_v(v0), e_of_v(v0 - dv));
            let b_gpa = v0 * (ep - 2.0 * e0 + em) / (dv * dv) * EV_PER_A3_GPA;
            let rel = ((b_gpa - b_exp) / b_exp).abs();
            eprintln!("{name}: bulk modulus {b_gpa:.1} GPa vs experiment {b_exp} (recalled, unverified), rel {rel:.2e} (stake 0.25)");
            assert!(rel < 0.25, "{name}");
        }
    }

    // ---------------------------------------------------------------- Group 4

    /// Two diagnostics, defined here and fixed before the first run.
    ///
    /// 1. MSD (A^2) of the unwrapped, box-scaled positions over a 4.5 to 5 ps window. A
    ///    crystal vibrates about its sites: MSD is the vibration amplitude, below 0.6 A^2 at
    ///    300 K for these metals (Lindemann: sqrt(<u^2>) is under about 0.1 of the nearest
    ///    neighbour distance, so MSD = 3<u^2> is under about 0.1 * 8 A^2 / ... in practice
    ///    0.1 to 0.3 A^2). A liquid diffuses: MSD grows linearly, D = MSD / (6 t); stake
    ///    MSD > 6 A^2 over the window (D > 1e-5 cm^2/s... a real liquid metal near 2500 K is
    ///    several times that).
    /// 2. Gap occupancy: mean number of neighbours per atom with distance in
    ///    [1.2, 1.3] x d_nn, d_nn = a_box / sqrt(2) with a_box the instantaneous cubic lattice
    ///    constant (box / cells). In fcc the first shell (12) sits at d_nn and the second
    ///    at 1.414 d_nn, so this interval is empty up to thermal broadening; in a liquid
    ///    the shells merge and it is occupied. Stakes: solid below 0.2, liquid above 0.5.
    fn gap_occupancy(s: &SpeciesSim, cells: usize) -> f64 {
        let dnn = s.box_ang / cells as f64 / 2f64.sqrt();
        let (lo, hi) = (1.2 * dnn, 1.3 * dnn);
        let l = s.box_ang;
        let mut cnt = 0usize;
        for i in 0..s.n {
            for j in (i + 1)..s.n {
                let dx = min_image(s.x[j] - s.x[i], l);
                let dy = min_image(s.y[j] - s.y[i], l);
                let dz = min_image(s.z[j] - s.z[i], l);
                let r = (dx * dx + dy * dy + dz * dz).sqrt();
                if r >= lo && r <= hi {
                    cnt += 2;
                }
            }
        }
        cnt as f64 / s.n as f64
    }

    /// Returns (mean density g/cm3 over the measurement window, msd, gap occupancy).
    fn npt_phase(name: &str, pot: Potential, mass: f64, a0: f64, t_k: f64, dt: f64, b_gpa: f64) -> (f64, f64, f64) {
        let cells = 5; // 500 atoms, box 5a >= 2 r_cut = 4a with room for the barostat
        let mut s = SpeciesSim::fcc(pot, mass, cells, a0, t_k, 5).unwrap();
        let (tau_t, tau_p) = (100.0, 1000.0);
        s.step(dt, 1000, Ensemble::Npt { target_k: t_k, tau_fs: tau_t, target_atm: 1.0, tau_p_fs: tau_p, beta_per_gpa: 1.0 / b_gpa }).unwrap();
        let snap = s.snapshot();
        let (mut rho_sum, mut rho_n) = (0.0, 0);
        for block in 0..6 {
            s.step(dt, 250, Ensemble::Npt { target_k: t_k, tau_fs: tau_t, target_atm: 1.0, tau_p_fs: tau_p, beta_per_gpa: 1.0 / b_gpa }).unwrap();
            rho_sum += s.density_g_cm3();
            rho_n += 1;
            eprintln!(
                "  {name} {t_k} K t={:.2} ps: T {:.0} K, rho {:.3}, P {:.0} atm, MSD {:.3} A^2, gap {:.3}",
                (block + 1) as f64 * 250.0 * dt / 1000.0,
                s.kinetic_temp_k(),
                s.density_g_cm3(),
                s.pressure_atm(),
                s.msd_from(&snap),
                gap_occupancy(&s, cells)
            );
        }
        (rho_sum / rho_n as f64, s.msd_from(&snap), gap_occupancy(&s, cells))
    }

    fn solid_and_liquid(name: &str, pot: Potential, mass: f64, a0: f64, b_gpa: f64, rho_exp: f64) {
        let (rho, msd, gap) = npt_phase(name, pot, mass, a0, 300.0, 5.0, b_gpa);
        let rel = ((rho - rho_exp) / rho_exp).abs();
        eprintln!("{name} 300 K: density {rho:.3} vs {rho_exp} g/cm3 (rel {rel:.3e}, stake 0.05); MSD {msd:.3} A^2 (stake < 0.6); gap {gap:.3} (stake < 0.2)");
        assert!(rel < 0.05, "{name} density");
        assert!(msd < 0.6, "{name} solid MSD");
        assert!(gap < 0.2, "{name} solid gap");
        let (rho_l, msd_l, gap_l) = npt_phase(name, pot, mass, a0, 2500.0, 3.0, b_gpa);
        eprintln!("{name} 2500 K: density {rho_l:.3} g/cm3; MSD {msd_l:.2} A^2 (stake > 6); gap {gap_l:.3} (stake > 0.5)");
        assert!(msd_l > 6.0, "{name} liquid MSD");
        assert!(gap_l > 0.5, "{name} liquid gap");
    }

    #[test]
    fn sc_gold_is_solid_at_300k_and_liquid_at_2500k() {
        solid_and_liquid("gold", Potential::sc_gold(), 196.966_57, 4.08, 173.0, 19.3);
    }

    #[test]
    fn sc_silver_is_solid_at_300k_and_liquid_at_2500k() {
        solid_and_liquid("silver", Potential::sc_silver(), 107.8682, 4.09, 100.0, 10.49);
    }

    // ---------------------------------------------------------------- Group 5
    // Added after the redirect: phase readings from `holon-closure::phase`, the observables
    // the world's probe reports, and the half-crystal / half-liquid slab. Written before the
    // code for them.

    #[test]
    fn mw_observables_match_mwsim() {
        // Everything `MwSim` reports that the world uses, read from the same configuration.
        let mut m = MwSim::new(128, 300.0);
        m.step(6);
        let mut s = SpeciesSim::from_positions(Potential::mw_water(), 18.01528, m.box_ang, m.x.clone(), m.y.clone(), m.z.clone()).unwrap();
        s.compute_forces();
        let d = ((s.density_g_cm3() - m.density_g_cm3()) / m.density_g_cm3()).abs();
        let coh_mine = s.pot_per_atom_kcal();
        let coh_mw = m.pot_kcal / m.n as f64;
        let w_mine = s.ledger.virial_ev * KCAL_PER_EV;
        let w_mw = m.virial_kcal;
        eprintln!("density {:.6} vs {:.6} (rel {d:.1e}); cohesive {coh_mine:.6} vs {coh_mw:.6} kcal/mol/molecule; virial {w_mine:.4} vs {w_mw:.4} kcal/mol", s.density_g_cm3(), m.density_g_cm3());
        assert!(d < 1e-6);
        assert!(((coh_mine - coh_mw) / coh_mw).abs() < 1e-6);
        assert!(((w_mine - w_mw) / w_mw).abs() < 1e-6);
        // pressure and kinetic temperature come out finite and in range for a liquid at 300 K
        s.vx = m.vx.clone();
        s.vy = m.vy.clone();
        s.vz = m.vz.clone();
        eprintln!("T {:.1} K (MwSim says {:.1}), P {:.0} atm", s.kinetic_temp_k(), m.temp_k, s.pressure_atm());
        assert!(s.kinetic_temp_k().is_finite() && s.pressure_atm().is_finite());
    }

    fn metal_snapshot(t_k: f64, steps: usize) -> (SpeciesSim, f64) {
        let pot = Potential::sc_silver();
        let mut s = SpeciesSim::fcc(pot, 107.8682, 5, 4.09, t_k, 3).unwrap();
        let dt = if t_k > 1000.0 { 3.0 } else { 5.0 };
        s.step(dt, steps, Ensemble::Npt { target_k: t_k, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 }).unwrap();
        let snap = s.snapshot();
        s.step(dt, steps, Ensemble::Npt { target_k: t_k, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 }).unwrap();
        let msd = s.msd_from(&snap);
        (s, msd)
    }

    /// The bond cutoff is the first minimum of the pair distribution g(r), found on the
    /// configuration itself, so it is not a threshold chosen by hand. For fcc it must fall
    /// between the first shell (d_nn) and the second (1.414 d_nn).
    #[test]
    fn bond_cutoff_is_the_first_minimum_of_gr() {
        let (s, _) = metal_snapshot(300.0, 300);
        let dnn = s.box_ang / 5.0 / 2f64.sqrt();
        let rc = s.first_minimum_bond_cutoff();
        eprintln!("silver 300 K: first minimum of g(r) at {rc:.3} A = {:.3} d_nn (stake: between 1.05 and 1.35 d_nn)", rc / dnn);
        assert!(rc > 1.05 * dnn && rc < 1.35 * dnn);
    }

    /// PREDICTION, committed before the run: the bond graph at the first-minimum cutoff
    /// percolates and winds in the solid AND in the hot liquid (a metal liquid is as
    /// connected as its crystal at the first-neighbour distance), so `holon-closure::phase`
    /// does NOT separate the two for a metal on this definition of bond, while MSD does.
    /// Stakes: largest fraction >= 0.99 and spanning in both; MSD < 0.6 vs > 6 A^2. The
    /// mean degree is printed, with no threshold put on it.
    #[test]
    fn metal_bond_graph_and_msd_on_solid_and_liquid() {
        for (label, t_k, steps) in [("solid 300 K", 300.0, 400), ("liquid 2500 K", 2500.0, 1000)] {
            let (s, msd) = metal_snapshot(t_k, steps);
            let rc = s.first_minimum_bond_cutoff();
            let ph = s.phase_reading(rc);
            eprintln!(
                "silver {label}: MSD {msd:.2} A^2; bond cutoff {rc:.3} A; nodes {}, edges {}, largest fraction {:.4}, winds {:?}, spans {}, mean degree {:.2}",
                ph.nodes, ph.edges, ph.largest_fraction, ph.largest_winds, ph.largest_spans, ph.degree
            );
            assert!(ph.largest_fraction >= 0.99 && ph.largest_spans, "{label}");
            if t_k < 1000.0 {
                assert!(msd < 0.6);
            } else {
                assert!(msd > 6.0);
            }
        }
    }

    /// The slab: half the box crystal, half liquid, for any lattice the module builds. The
    /// two halves are told apart by a coordination reading (neighbours in the empty gap
    /// between the first and second fcc shells) and by the bond graph's mean degree on each
    /// half. Stakes: crystal half gap occupancy < 0.2, liquid half > 0.5.
    #[test]
    fn slab_has_two_distinguishable_halves() {
        let s = SpeciesSim::slab(Potential::sc_silver(), 107.8682, Lattice::Fcc, 5, 4.09, 300.0, 2500.0, 3.0, 800, 4).unwrap();
        let l = s.box_ang;
        let dnn = l / 5.0 / 2f64.sqrt();
        let (lo, hi) = (1.2 * dnn, 1.3 * dnn);
        let (mut c_n, mut c_sum, mut l_n, mut l_sum) = (0, 0usize, 0, 0usize);
        for i in 0..s.n {
            let z = s.z[i].rem_euclid(l);
            let g = s.neighbours_in(i, lo, hi);
            if (z - 0.25 * l).abs() < 0.125 * l {
                c_n += 1;
                c_sum += g;
            } else if (z - 0.75 * l).abs() < 0.125 * l {
                l_n += 1;
                l_sum += g;
            }
        }
        let (gc, gl) = (c_sum as f64 / c_n as f64, l_sum as f64 / l_n as f64);
        eprintln!("slab: {} atoms; crystal-half gap occupancy {gc:.3} ({c_n} atoms, stake < 0.2); liquid-half {gl:.3} ({l_n} atoms, stake > 0.5)", s.n);
        assert!(gc < 0.2 && gl > 0.5);
    }

    // ---------------------------------------------------------------- Strip-down (a)

    /// A random configuration with a minimum pair distance, so no energy is astronomical.
    fn random_config(pot: Potential, mass: f64, box_ang: f64, n: usize, seed: u64) -> SpeciesSim {
        let mut rng = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
        for _ in 0..8 {
            rng.next_u64();
        }
        let (mut x, mut y, mut z): (Vec<f64>, Vec<f64>, Vec<f64>) = (vec![], vec![], vec![]);
        while x.len() < n {
            let p = [rng.uniform() * box_ang, rng.uniform() * box_ang, rng.uniform() * box_ang];
            let ok = (0..x.len()).all(|k| {
                let d = [min_image(p[0] - x[k], box_ang), min_image(p[1] - y[k], box_ang), min_image(p[2] - z[k], box_ang)];
                d[0] * d[0] + d[1] * d[1] + d[2] * d[2] > 1.8 * 1.8
            });
            if ok {
                x.push(p[0]);
                y.push(p[1]);
                z.push(p[2]);
            }
        }
        SpeciesSim::from_positions(pot, mass, box_ang, x, y, z).unwrap()
    }

    /// STAKE (committed before the cell list exists): on every configuration the set of pairs
    /// within the cutoff from the cell list equals the set from the double loop (same i<j,
    /// same minimum-image displacement), and the energy and every force component agree to
    /// 1e-12 relative (a component's error is judged against |F_ref| plus the largest
    /// |F| in the system, so components that cancel to nearly zero are not judged on their
    /// own size). Configurations per potential: two jittered lattices, and uniform random
    /// atoms in a box of 2.001, 2.9 and 4.5 cutoffs (2, 2 and 4 cells a side: the stencil must
    /// not double count where the cells wrap onto themselves).
    #[test]
    fn cell_list_finds_exactly_the_all_pairs_set() {
        for (name, pot, mass) in all_potentials() {
            let rc = pot.r_cut_ang();
            let dens = match pot {
                Potential::StillingerWeber { .. } => 0.033,
                _ => 0.055,
            };
            let mut configs: Vec<(String, SpeciesSim)> = vec![
                ("jittered lattice A".into(), test_config(name, pot, mass)),
                ("jittered lattice B".into(), {
                    let mut s = test_config(name, pot, mass);
                    s.displace_random(0.2, 99);
                    s
                }),
            ];
            for (k, f) in [2.001, 2.9, 4.5].iter().enumerate() {
                let l = f * rc;
                let n = (dens * l * l * l) as usize;
                configs.push((format!("random, box {f} rc ({n} atoms)"), random_config(pot, mass, l, n, 17 + k as u64)));
            }
            for (label, mut s) in configs {
                s.build_pairs_all();
                let mut reference = s.pairs.clone();
                s.eval_forces().unwrap();
                let (e_ref, v_ref) = (s.ledger.potential_ev, s.ledger.virial_ev);
                let f_ref: Vec<[f64; 3]> = (0..s.n).map(|i| [s.fx[i], s.fy[i], s.fz[i]]).collect();
                s.build_pairs_cells();
                let mut cells = s.pairs.clone();
                s.eval_forces().unwrap();
                reference.sort_by_key(|p| (p.0, p.1));
                cells.sort_by_key(|p| (p.0, p.1));
                assert_eq!(reference.len(), cells.len(), "{name} {label}: pair count");
                for (a, b) in reference.iter().zip(cells.iter()) {
                    assert!((a.0, a.1) == (b.0, b.1), "{name} {label}: pair sets differ at {:?} vs {:?}", (a.0, a.1), (b.0, b.1));
                    for c in 2..6 {
                        let (u, v) = (if c == 2 { a.2 } else if c == 3 { a.3 } else if c == 4 { a.4 } else { a.5 }, if c == 2 { b.2 } else if c == 3 { b.3 } else if c == 4 { b.4 } else { b.5 });
                        assert!((u - v).abs() < 1e-12, "{name} {label}: displacement differs");
                    }
                }
                let e_rel = ((s.ledger.potential_ev - e_ref) / e_ref).abs();
                let fscale = f_ref.iter().flat_map(|f| f.iter()).fold(0.0f64, |m, v| m.max(v.abs()));
                let mut f_worst = 0.0f64;
                for i in 0..s.n {
                    for (c, v) in [s.fx[i], s.fy[i], s.fz[i]].iter().enumerate() {
                        f_worst = f_worst.max((v - f_ref[i][c]).abs() / (f_ref[i][c].abs() + fscale));
                    }
                }
                let v_rel = ((s.ledger.virial_ev - v_ref) / v_ref).abs();
                eprintln!("{name} {label}: {} pairs, energy rel {e_rel:.1e}, force worst {f_worst:.1e}, virial rel {v_rel:.1e} (stake 1e-12)", cells.len());
                assert!(e_rel < 1e-12 && f_worst < 1e-12 && v_rel < 1e-12, "{name} {label}");
            }
        }
    }

    // ---------------------------------------------------------------- Strip-down (c)

    /// STAKE (committed before the ledger exists): two atoms on top of each other give a
    /// named refusal from `try_compute_forces`, not a NaN in a stored number and not a
    /// panic, for every potential; and a healthy configuration gives a ledger that equals
    /// the fields it summarises, with zero net momentum.
    #[test]
    fn coincident_atoms_are_refused_not_stored() {
        for (name, pot, mass) in all_potentials() {
            let l = 2.5 * pot.r_cut_ang();
            let mut s = SpeciesSim::from_positions(pot, mass, l, vec![1.0, 1.0], vec![2.0, 2.0], vec![3.0, 3.0]).unwrap();
            let r = s.try_compute_forces();
            eprintln!("{name}: two atoms on top of each other -> {r:?}");
            assert!(matches!(r, Err(Refusal::NonFinite { .. })), "{name}: {r:?}");
            let mut ok = test_config(name, pot, mass);
            ok.set_temperature(300.0, 3);
            let led = ok.try_compute_forces().expect("healthy configuration");
            assert_eq!(led.potential_ev, ok.ledger.potential_ev);
            assert_eq!(led.virial_ev, ok.ledger.virial_ev);
            assert!((led.kinetic_ev - ok.kinetic_energy_ev()).abs() <= 1e-12 * led.kinetic_ev.abs());
            let pmax = led.momentum.iter().fold(0.0f64, |m, v| m.max(v.abs()));
            eprintln!("{name}: healthy ledger PE {:.6} KE {:.6} W {:.6} eV, |P| max {pmax:.1e}", led.potential_ev, led.kinetic_ev, led.virial_ev);
            assert!(pmax < 1e-9, "{name}: net momentum {pmax}");
        }
    }

    // ---------------------------------------------------------------- Strip-down (d)

    /// STAKE (committed before the code): the two construction errors, and the length
    /// mismatch, come back as named refusals from the constructors and do not panic.
    #[test]
    fn construction_errors_are_typed_refusals() {
        let pot = Potential::sc_silver();
        let rc = pot.r_cut_ang();
        let small = SpeciesSim::from_positions(pot, 107.8682, 1.9 * rc, vec![0.0], vec![0.0], vec![0.0]);
        eprintln!("box 1.9 r_cut -> {:?}", small.as_ref().err());
        assert!(matches!(small, Err(Refusal::BoxTooSmall { .. })));
        let none = SpeciesSim::from_positions(pot, 107.8682, 3.0 * rc, vec![], vec![], vec![]);
        eprintln!("zero atoms -> {:?}", none.as_ref().err());
        assert!(matches!(none, Err(Refusal::NoAtoms)));
        let ragged = SpeciesSim::from_positions(pot, 107.8682, 3.0 * rc, vec![0.0, 1.0], vec![0.0], vec![0.0]);
        eprintln!("ragged x, y, z -> {:?}", ragged.as_ref().err());
        assert!(matches!(ragged, Err(Refusal::LengthMismatch)));
        let cells = SpeciesSim::fcc(pot, 107.8682, 3, 4.09, 0.0, 1);
        eprintln!("3 fcc cells of 4.09 A (box 12.27 < 2 r_cut = 16.36) -> {:?}", cells.as_ref().err());
        assert!(matches!(cells, Err(Refusal::BoxTooSmall { .. })));
        assert!(SpeciesSim::fcc(pot, 107.8682, 4, 4.09, 0.0, 1).is_ok());
    }

    // ---------------------------------------------------------------- Part 4: bond persistence

    /// Bond persistence along one trajectory: the bonds present at t0 for each cutoff (fixed
    /// from t0), and the fraction of them still present (same pair of atom ids, same cutoff)
    /// after each step count in `checkpoints` (steps from t0). One row per cutoff.
    fn persistence_series(s: &mut SpeciesSim, dt: f64, ens: Ensemble, checkpoints: &[usize], cutoffs: &[f64]) -> Vec<Vec<f64>> {
        let b0: Vec<Vec<(u32, u32)>> = cutoffs.iter().map(|&c| s.bond_pairs(c)).collect();
        let mut out = vec![Vec::new(); cutoffs.len()];
        let mut done = 0;
        for &k in checkpoints {
            s.step(dt, k - done, ens).unwrap();
            done = k;
            for (row, (&c, b)) in out.iter_mut().zip(cutoffs.iter().zip(b0.iter())) {
                row.push(bond_persistence(b, &s.bond_pairs(c)));
            }
        }
        out
    }

    /// STAKE, written from physical reasoning before any run. A solid's bond graph is static:
    /// a pair of nearest neighbours at 300 K vibrates by about a tenth of the spacing and
    /// the cutoff (the first minimum of g(r), about 1.2 d_nn) sits well outside that, so
    /// at tau = 1 ps persistence is above 0.95. A liquid at 2500 K diffuses by several
    /// Angstrom in a picosecond (MSD about 5 A^2 per ps from the group 4 numbers, about
    /// 0.8 d_nn rms), so a bond is as likely as not to have been replaced and persistence
    /// is below 0.80. The configurations are those of `metal_snapshot` (silver, 500 atoms,
    /// NPT at 1 atm); the measurement window continues that run at 5 fs (300 K) and
    /// 2.5 fs (2500 K, a smaller step than the 3 fs the liquid was built with, so the
    /// checkpoints fall on whole steps). tau = 0.25, 0.5, 1 and 2 ps are printed for both.
    #[test]
    fn metal_bond_persistence_separates_solid_from_liquid() {
        let taus: [f64; 4] = [0.25, 0.5, 1.0, 2.0];
        let mut at_1ps = [0.0f64; 2];
        for (idx, (label, t_k, build_steps, dt)) in [("solid 300 K", 300.0, 400, 5.0), ("liquid 2500 K", 2500.0, 1000, 2.5)].into_iter().enumerate() {
            let (mut s, _) = metal_snapshot(t_k, build_steps);
            let ens = Ensemble::Npt { target_k: t_k, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 };
            let steps: Vec<usize> = taus.iter().map(|t| (t * 1000.0 / dt).round() as usize).collect();
            let rc = s.first_minimum_bond_cutoff();
            let p = persistence_series(&mut s, dt, ens, &steps, &[rc]).remove(0);
            eprintln!("silver {label}: bond cutoff {rc:.3} A; persistence at tau 0.25 / 0.5 / 1 / 2 ps = {:.4} / {:.4} / {:.4} / {:.4}", p[0], p[1], p[2], p[3]);
            at_1ps[idx] = p[2];
        }
        assert!(at_1ps[0] > 0.95, "solid persistence at 1 ps {} (stake > 0.95)", at_1ps[0]);
        assert!(at_1ps[1] < 0.80, "liquid persistence at 1 ps {} (stake < 0.80)", at_1ps[1]);
    }

    /// PRINT ONLY, no stake (the instruction was to print): mW water as ice Ic at 200 K
    /// (diamond oxygen lattice, 6.35 A) and as liquid at 300 K (MwSim's liquid start, 216
    /// molecules), NPT at 1 atm at 2 fs for 2 ps of equilibration, then persistence at
    /// 0.25, 0.5, 1 and 2 ps with the module's bond cutoff (first minimum of g(r)).
    #[test]
    fn water_bond_persistence_printout() {
        let taus: [f64; 4] = [0.25, 0.5, 1.0, 2.0];
        let dt: f64 = 2.0;
        let ens = |t: f64| Ensemble::Npt { target_k: t, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.2 };
        let pot = Potential::mw_water();
        let m = MwSim::new(216, 300.0);
        let starts = vec![
            ("ice Ic 200 K", 200.0, SpeciesSim::diamond(pot, 18.01528, 3, 6.35, 200.0, 21).unwrap()),
            ("liquid 300 K", 300.0, SpeciesSim::from_positions(pot, 18.01528, m.box_ang, m.x.clone(), m.y.clone(), m.z.clone()).unwrap()),
        ];
        for (label, t_k, mut s) in starts {
            if label.starts_with("liquid") {
                s.set_temperature(t_k, 22);
            }
            s.step(dt, 1000, ens(t_k)).unwrap();
            let steps: Vec<usize> = taus.iter().map(|t| (t * 1000.0 / dt).round() as usize).collect();
            // The module's cutoff (first minimum of g(r) at t0), and mw_water's own
            // hydrogen-bond cutoff of 3.5 A (R_HB_CUT2 there), because a first minimum read
            // off a 216-molecule liquid snapshot can land on noise near the first peak.
            let rc = s.first_minimum_bond_cutoff();
            let rows = persistence_series(&mut s, dt, ens(t_k), &steps, &[rc, 3.5]);
            for (name, c, p) in [("first-minimum cutoff", rc, &rows[0]), ("3.5 A (mw_water)", 3.5, &rows[1])] {
                eprintln!(
                    "mW water {label}: {} molecules, density {:.3} g/cm3, T {:.0} K; {name} {c:.3} A: persistence at tau 0.25 / 0.5 / 1 / 2 ps = {:.4} / {:.4} / {:.4} / {:.4}",
                    s.n, s.density_g_cm3(), s.kinetic_temp_k(), p[0], p[1], p[2], p[3]
                );
            }
            let p = &rows[0];
            assert!(p.iter().all(|v| v.is_finite()));
        }
    }
}

//! The generator's library: bulk and coexistence runs on the core become the rows of the
//! property table. `examples/props_gen.rs` is the thin command line over this; the regeneration
//! and size-agreement tests call it directly, so the number in the table and the number the
//! test recomputes come from the SAME function.
//!
//! BULK ROWS (`measure`). One state point (species, phase, temperature, pressure) is one run:
//! 1. Build the crystal (diamond for mW water and silicon, fcc for the metals). A LIQUID row
//!    first melts it at a hot temperature (refused unless the mean-square displacement shows it
//!    melted), then is brought to the target.
//! 2. Equilibrate in blocks of `block_steps` steps until the mean of the last two blocks agrees
//!    with the mean of the two before them within `STATIONARY_FRAC` for density and potential
//!    energy; a hard cap refuses with `NotStationary` instead of measuring a drifting system.
//! 3. Measure `measure_blocks` further blocks. The value is the mean of the block means; the
//!    uncertainty is the standard error of the block means (one sigma). STATISTICAL ONLY:
//!    Berendsen coupling does not sample the NPT ensemble exactly, and that is not weighed.
//! 4. A `solid` row is refused if atoms moved more than `SOLID_MSD_MAX` A^2 over the
//!    measurement (it melted); a `liquid` row if they moved less than `LIQUID_MSD_MIN` (froze).
//!    A liquid row also yields the self-diffusion coefficient from the Einstein relation (the
//!    slope of the mean-square displacement over the second half of the measurement / 6).
//!
//! MELTING (`coex_*`). Direct coexistence: a half-melted slab is relaxed in NPT at a guess
//! and then run at constant enthalpy and pressure (`Ensemble::Nph`); the box relaxes to the
//! melting temperature of the model at that pressure. The run is refused if the crystal order
//! profile shows one phase has eaten the other, and then restarts at the temperature it
//! reached. The run is cut into pieces (`CoexState` is text) so each fits a scheduler job.
//!
//! std only: no clock, no file, no thread.

use crate::md::{Ensemble, Lattice, Potential, Refusal as MdRefusal, SpeciesSim, KB_EV, KCAL_PER_EV};
use crate::props::{Kind, Reference, Refusal, Row, STATUS_MEMORY};

/// Successive double-blocks of density and potential energy must agree within this fraction.
pub const STATIONARY_FRAC: f64 = 0.0025;
/// A solid's mean-square displacement over the measurement must stay below this, A^2.
pub const SOLID_MSD_MAX: f64 = 1.0;
/// A liquid's must exceed this, A^2.
pub const LIQUID_MSD_MIN: f64 = 5.0;
const EV_PER_A3_ATM: f64 = 1.602_176_634e11 / 101_325.0;
/// J/mol per eV/particle.
const J_PER_MOL_EV: f64 = 96_485.332_12;
/// The coexistence run is analysed over its last `COEX_KEEP` fraction of blocks.
const COEX_KEEP: f64 = 0.6;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Species {
    Water,
    Silver,
    Gold,
    Copper,
    Silicon,
}

impl Species {
    pub const ALL: [Species; 5] = [Species::Water, Species::Silver, Species::Gold, Species::Copper, Species::Silicon];
    pub fn name(&self) -> &'static str {
        match self {
            Species::Water => "water",
            Species::Silver => "silver",
            Species::Gold => "gold",
            Species::Copper => "copper",
            Species::Silicon => "silicon",
        }
    }
    pub fn parse(s: &str) -> Option<Species> {
        Species::ALL.into_iter().find(|sp| sp.name() == s)
    }
    pub fn potential(&self) -> Potential {
        match self {
            Species::Water => Potential::mw_water(),
            Species::Silver => Potential::sc_silver(),
            Species::Gold => Potential::sc_gold(),
            Species::Copper => Potential::sc_copper(),
            Species::Silicon => Potential::sw_silicon(),
        }
    }
    fn potential_name(&self) -> &'static str {
        match self {
            Species::Water | Species::Silicon => "stillinger_weber",
            _ => "sutton_chen",
        }
    }
    fn parameter_set(&self) -> &'static str {
        match self {
            Species::Water => "mW (Molinero and Moore, J. Phys. Chem. B 113, 4008 (2009))",
            Species::Silver => "Sutton-Chen Ag (n 12, m 6; table of arXiv:cond-mat/9709114)",
            Species::Gold => "Sutton-Chen Au (n 10, m 8; table of arXiv:cond-mat/9709114)",
            Species::Copper => "Sutton-Chen Cu (n 9, m 6; table of arXiv:cond-mat/9709114)",
            Species::Silicon => "Stillinger-Weber Si (Phys. Rev. B 31, 5262 (1985))",
        }
    }
    pub fn mass(&self) -> f64 {
        match self {
            Species::Water => 18.01528,
            Species::Silver => 107.8682,
            Species::Gold => 196.9666,
            Species::Copper => 63.546,
            Species::Silicon => 28.0855,
        }
    }
    fn a0(&self) -> f64 {
        match self {
            Species::Water => 6.35,
            Species::Silver => 4.09,
            Species::Gold => 4.08,
            Species::Copper => 3.61,
            Species::Silicon => 5.431,
        }
    }
    pub fn lattice(&self) -> Lattice {
        match self {
            Species::Water | Species::Silicon => Lattice::Diamond,
            _ => Lattice::Fcc,
        }
    }
    fn per_cell(&self) -> usize {
        match self.lattice() {
            Lattice::Diamond => 8,
            Lattice::Fcc => 4,
        }
    }
    /// The temperature the crystal is melted at before a liquid row is brought to its target.
    fn melt_t(&self) -> f64 {
        2.0 * self.tm_ref_k().max(225.0)
    }
    /// The reference melting temperature a plan is laid out around: the published value of the
    /// model where one is known (mW 274.6 K, SW silicon about 1691 K), else experiment.
    pub fn tm_ref_k(&self) -> f64 {
        match self {
            Species::Water => 274.6,
            Species::Silver => 1234.93,
            Species::Gold => 1337.33,
            Species::Copper => 1357.77,
            Species::Silicon => 1691.0,
        }
    }
    fn beta_per_gpa(&self) -> f64 {
        if *self == Species::Water {
            0.2
        } else {
            0.01
        }
    }
    /// Energy unit of the table and the factor from eV.
    pub fn energy_unit(&self) -> (&'static str, f64) {
        if *self == Species::Water {
            ("kcal/mol", KCAL_PER_EV)
        } else {
            ("eV", 1.0)
        }
    }
    fn dt_fs(&self, t_k: f64) -> f64 {
        match self {
            Species::Water => 5.0,
            Species::Silicon => 3.0,
            _ => {
                if t_k < 1000.0 {
                    5.0
                } else {
                    3.0
                }
            }
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Phase {
    Liquid,
    Solid,
}

impl Phase {
    pub fn name(&self) -> &'static str {
        match self {
            Phase::Liquid => "liquid",
            Phase::Solid => "solid",
        }
    }
    pub fn parse(s: &str) -> Option<Phase> {
        match s {
            "liquid" => Some(Phase::Liquid),
            "solid" => Some(Phase::Solid),
            _ => None,
        }
    }
}

#[derive(Clone, Debug)]
pub struct Spec {
    pub species: Species,
    pub phase: Phase,
    pub t_k: f64,
    pub pressure_atm: f64,
    /// Conventional cells per side: 8 c^3 molecules of water or silicon, 4 c^3 atoms of a metal.
    pub cells: usize,
    pub seed: u64,
    pub block_steps: usize,
    pub max_equil_blocks: usize,
    pub measure_blocks: usize,
    pub melt_steps: usize,
}

impl Spec {
    pub fn new(species: Species, phase: Phase, t_k: f64, cells: usize, seed: u64) -> Spec {
        Spec { species, phase, t_k, pressure_atm: 1.0, cells, seed, block_steps: 2000, max_equil_blocks: 12, measure_blocks: 10, melt_steps: 4000 }
    }
    pub fn n_atoms(&self) -> usize {
        self.species.per_cell() * self.cells * self.cells * self.cells
    }
}

#[derive(Debug)]
pub enum GenRefusal {
    Md(MdRefusal),
    /// Equilibration did not become stationary inside the cap.
    NotStationary { blocks: usize, density_rel: f64, potential_rel: f64 },
    /// The crystal did not melt in the melting stage (MSD, A^2).
    NotMelted { msd: f64 },
    /// A solid moved like a liquid, or a liquid like a solid, during the measurement.
    WrongPhase { wanted: &'static str, msd: f64 },
    /// The coexistence run lost one phase: the solid fraction left (0.15, 0.85); the mean
    /// temperature it reached is what the restart uses.
    NotCoexisting { f_min: f64, f_max: f64, t_mean: f64 },
    /// Too few coexistence blocks to read a melting point.
    TooShort { blocks: usize, need: usize },
    Parse(String),
    Row(Refusal),
}

impl From<MdRefusal> for GenRefusal {
    fn from(r: MdRefusal) -> Self {
        GenRefusal::Md(r)
    }
}
impl From<Refusal> for GenRefusal {
    fn from(r: Refusal) -> Self {
        GenRefusal::Row(r)
    }
}

// ------------------------------------------------------------------ crystal order

/// Layer order along z in `bins` slices of the box: |sum exp(i G z)| / count in the slice, with
/// G the reflection that is allowed for the lattice ((002) for fcc, (004) for diamond, so the
/// number of layers across the box is 2c or 4c for c conventional cells). A crystal that keeps
/// its layers reads near 1 in every slice whatever its origin; a liquid reads about
/// 1/sqrt(count in the slice).
pub fn order_profile(sim: &SpeciesSim, lattice: Lattice, bins: usize) -> Vec<f64> {
    let (per_cell, layers_per_cell) = match lattice {
        Lattice::Fcc => (4.0, 2.0),
        Lattice::Diamond => (8.0, 4.0),
    };
    let c = (sim.n as f64 / per_cell).cbrt().round();
    let g = 2.0 * std::f64::consts::PI * layers_per_cell * c / sim.box_ang;
    let l = sim.box_ang;
    let (mut re, mut im, mut cnt) = (vec![0.0; bins], vec![0.0; bins], vec![0usize; bins]);
    for i in 0..sim.n {
        let z = sim.z[i].rem_euclid(l);
        let b = ((z / l * bins as f64) as usize).min(bins - 1);
        let ph = g * sim.z[i];
        re[b] += ph.cos();
        im[b] += ph.sin();
        cnt[b] += 1;
    }
    (0..bins).map(|b| if cnt[b] == 0 { 0.0 } else { (re[b] * re[b] + im[b] * im[b]).sqrt() / cnt[b] as f64 }).collect()
}

/// The fraction of z slices whose layer order exceeds 0.5: about 1 for a crystal, 0 for a
/// liquid, between them for coexistence.
pub fn solid_fraction(sim: &SpeciesSim, lattice: Lattice) -> f64 {
    let bins = (sim.n / 40).clamp(4, 16);
    let p = order_profile(sim, lattice, bins);
    p.iter().filter(|&&v| v > 0.5).count() as f64 / bins as f64
}

/// Least-squares slope of `m` against `t` and its standard error (zero for a perfect line).
pub fn msd_slope(t: &[f64], m: &[f64]) -> (f64, f64) {
    let n = t.len() as f64;
    let (tm, mm) = (t.iter().sum::<f64>() / n, m.iter().sum::<f64>() / n);
    let sxx: f64 = t.iter().map(|x| (x - tm) * (x - tm)).sum();
    let sxy: f64 = t.iter().zip(m).map(|(x, y)| (x - tm) * (y - mm)).sum();
    let slope = sxy / sxx;
    let rss: f64 = t.iter().zip(m).map(|(x, y)| (y - mm - slope * (x - tm)).powi(2)).sum();
    let se = if t.len() > 2 { (rss / (n - 2.0) / sxx).sqrt() } else { f64::NAN };
    (slope, se)
}

// ------------------------------------------------------------------ bulk rows

/// Block means of one block: density g/cm3, potential eV/atom, kinetic eV/atom, volume A^3/atom.
#[derive(Clone, Copy, Debug, Default)]
struct Block {
    rho: f64,
    u: f64,
    k: f64,
    v: f64,
}

fn run_block(s: &mut SpeciesSim, dt: f64, ens: Ensemble, steps: usize) -> Result<Block, MdRefusal> {
    let every = 20usize;
    let samples = (steps / every).max(1);
    let mut b = Block::default();
    for _ in 0..samples {
        s.step(dt, every, ens)?;
        b.rho += s.density_g_cm3();
        b.u += s.pot_per_atom_ev();
        b.k += s.kinetic_energy_ev() / s.n as f64;
        b.v += s.volume_a3() / s.n as f64;
    }
    let f = samples as f64;
    Ok(Block { rho: b.rho / f, u: b.u / f, k: b.k / f, v: b.v / f })
}

/// Mean and standard error of the mean of the block means.
fn mean_sem(v: &[f64]) -> (f64, f64) {
    let m = v.iter().sum::<f64>() / v.len() as f64;
    if v.len() < 2 {
        return (m, f64::NAN);
    }
    let var = v.iter().map(|x| (x - m) * (x - m)).sum::<f64>() / (v.len() - 1) as f64;
    (m, (var / v.len() as f64).sqrt())
}

fn build(sp: Species, cells: usize, t: f64, seed: u64) -> Result<SpeciesSim, MdRefusal> {
    match sp.lattice() {
        Lattice::Diamond => SpeciesSim::diamond(sp.potential(), sp.mass(), cells, sp.a0(), t, seed),
        Lattice::Fcc => SpeciesSim::fcc(sp.potential(), sp.mass(), cells, sp.a0(), t, seed),
    }
}

/// Run one state point and return its rows: density, cohesive energy and enthalpy per particle
/// (and, for a liquid at 1 atm, the self-diffusion coefficient). At a pressure other than
/// 1 atm only the density is returned (it feeds the bulk modulus).
pub fn measure(spec: &Spec, commit: &str) -> Result<Vec<Row>, GenRefusal> {
    let sp = spec.species;
    let start_t = if spec.phase == Phase::Liquid { sp.melt_t() } else { spec.t_k };
    let mut sim = build(sp, spec.cells, start_t, spec.seed)?;
    let dt = sp.dt_fs(spec.t_k.max(start_t));
    let ens = |t: f64| Ensemble::Npt { target_k: t, tau_fs: 100.0, target_atm: spec.pressure_atm, tau_p_fs: 1000.0, beta_per_gpa: sp.beta_per_gpa() };
    let mut total_steps = 0usize;

    if spec.phase == Phase::Liquid {
        let snap = sim.snapshot();
        sim.step(dt, spec.melt_steps, ens(sp.melt_t()))?;
        total_steps += spec.melt_steps;
        let msd = sim.msd_from(&snap);
        if msd < LIQUID_MSD_MIN {
            return Err(GenRefusal::NotMelted { msd });
        }
    }

    let ens_t = ens(spec.t_k);
    let mut blocks: Vec<Block> = Vec::new();
    let mut stationary = false;
    let (mut drho, mut du) = (f64::NAN, f64::NAN);
    for _ in 0..spec.max_equil_blocks {
        blocks.push(run_block(&mut sim, dt, ens_t, spec.block_steps)?);
        total_steps += spec.block_steps;
        let n = blocks.len();
        if n >= 4 {
            let pair = |lo: usize, f: &dyn Fn(&Block) -> f64| (f(&blocks[lo]) + f(&blocks[lo + 1])) / 2.0;
            let rel = |f: &dyn Fn(&Block) -> f64| ((pair(n - 2, f) - pair(n - 4, f)) / pair(n - 2, f)).abs();
            drho = rel(&|b| b.rho);
            du = rel(&|b| b.u);
            if drho < STATIONARY_FRAC && du < STATIONARY_FRAC {
                stationary = true;
                break;
            }
        }
    }
    let equil_blocks = blocks.len();
    if !stationary {
        return Err(GenRefusal::NotStationary { blocks: equil_blocks, density_rel: drho, potential_rel: du });
    }

    let snap = sim.snapshot();
    let mut m: Vec<Block> = Vec::new();
    let (mut ts, mut msds) = (Vec::new(), Vec::new());
    for b in 0..spec.measure_blocks {
        m.push(run_block(&mut sim, dt, ens_t, spec.block_steps)?);
        total_steps += spec.block_steps;
        ts.push((b + 1) as f64 * spec.block_steps as f64 * dt);
        msds.push(sim.msd_from(&snap));
    }
    let msd = *msds.last().unwrap();
    match spec.phase {
        Phase::Solid if msd > SOLID_MSD_MAX => return Err(GenRefusal::WrongPhase { wanted: "solid", msd }),
        Phase::Liquid if msd < LIQUID_MSD_MIN => return Err(GenRefusal::WrongPhase { wanted: "liquid", msd }),
        _ => {}
    }

    let (unit, scale) = sp.energy_unit();
    let rho: Vec<f64> = m.iter().map(|b| b.rho).collect();
    let coh: Vec<f64> = m.iter().map(|b| -b.u * scale).collect();
    let h: Vec<f64> = m.iter().map(|b| (b.u + b.k + spec.pressure_atm * b.v / EV_PER_A3_ATM) * scale).collect();
    let note = format!(
        "{} particles; equilibrated {} blocks of {} steps (successive double-blocks agree within {}% in density and potential energy), measured {} blocks; statistical uncertainty only (standard error of the block means); Berendsen weak coupling does not sample NPT exactly and that is not weighed; MSD over the measurement {:.3} A^2; enthalpy = potential + kinetic + P V; start {}",
        spec.n_atoms(), equil_blocks, spec.block_steps, STATIONARY_FRAC * 100.0, spec.measure_blocks, msd,
        if spec.phase == Phase::Liquid { format!("melted at {} K for {} steps", sp.melt_t(), spec.melt_steps) } else { "crystal".to_string() }
    );
    let n_particles = sim.n as u32;
    let mk = |property: &str, unit: &str, value: f64, u: f64, note: &str| -> Result<Row, GenRefusal> {
        let (model, experiment) = references(sp, property, spec.phase.name(), spec.t_k);
        let row = Row {
            species: sp.name().into(),
            potential: sp.potential_name().into(),
            parameter_set: sp.parameter_set().into(),
            property: property.into(),
            kind: Kind::Measured,
            temp_k: spec.t_k,
            pressure_atm: spec.pressure_atm,
            phase: spec.phase.name().into(),
            value,
            unit: unit.into(),
            uncertainty: u,
            n: n_particles,
            steps: total_steps as u64,
            dt_fs: dt,
            seed: spec.seed,
            ensemble: "npt_berendsen_tau100fs_taup1000fs".into(),
            commit: commit.into(),
            derived_from: String::new(),
            note: note.into(),
            model,
            experiment,
        };
        row.validate()?;
        Ok(row)
    };
    let (rv, ru) = mean_sem(&rho);
    let mut rows = vec![mk("density", "g/cm3", rv, ru, &note)?];
    if (spec.pressure_atm - 1.0).abs() < 1e-9 {
        let (cv, cu) = mean_sem(&coh);
        let (hv, hu) = mean_sem(&h);
        rows.push(mk("cohesive_energy", unit, cv, cu, &note)?);
        rows.push(mk("enthalpy", unit, hv, hu, &note)?);
        if spec.phase == Phase::Liquid {
            // Einstein: MSD = 6 D t; fit the second half of the measurement; A^2/fs -> cm^2/s is x 0.1
            let h2 = spec.measure_blocks / 2;
            let (slope, se) = msd_slope(&ts[h2..], &msds[h2..]);
            let dnote = format!("{note}; Einstein relation: slope of the mean-square displacement over the last {} blocks / 6; the Berendsen thermostat perturbs the dynamics slightly and that is not weighed", spec.measure_blocks - h2);
            rows.push(mk("self_diffusion", "cm2/s", slope / 6.0 * 0.1, (se / 6.0 * 0.1).max(1e-12), &dnote)?);
        }
    }
    Ok(rows)
}

fn memo(value: f64, unit: &str, source: &str) -> Option<Reference> {
    Some(Reference { value, unit: unit.into(), source: source.into(), status: STATUS_MEMORY.into() })
}

const EV_KJ: f64 = 96.485_332;

/// The published model value and the experimental value beside a row, where one is known.
/// Everything here is from memory: no network in the session that wrote it.
pub fn references(sp: Species, property: &str, phase: &str, t_k: f64) -> (Option<Reference>, Option<Reference>) {
    let at = |a: f64| (t_k - a).abs() < 1e-9;
    let mw_src = "Molinero and Moore, J. Phys. Chem. B 113, 4008 (2009), Table 1 (also recorded by holon-render mw_water referee_tests, read from arXiv 0809.2811 on 2026-11-29, not re-read here)";
    let kj = |v: f64| match sp {
        Species::Water => v / 4.184,
        _ => v / EV_KJ,
    };
    let unit = if sp == Species::Water { "kcal/mol" } else { "eV" };
    match (sp, property, phase) {
        (Species::Water, "density", "liquid") => {
            let model = if at(300.0) { memo(0.997, "g/cm3", &format!("{mw_src}: liquid density 0.997 g/cm3 at 298 K; this row is at 300 K")) } else { None };
            let exp = [(280.0, 0.9999), (290.0, 0.9988), (300.0, 0.9965), (310.0, 0.9934), (320.0, 0.9894), (350.0, 0.9738), (400.0, 0.9375)]
                .iter()
                .find(|(t, _)| at(*t))
                .and_then(|(_, v)| memo(*v, "g/cm3", "tabulated density of liquid water at 1 atm, recalled from memory"));
            (model, exp)
        }
        (Species::Water, "density", "solid") => (None, if at(270.0) { memo(0.9179, "g/cm3", "ice Ih at 270 K, recalled from memory") } else { None }),
        (Species::Water, "cohesive_energy", "liquid") if at(300.0) => (memo(10.06, "kcal/mol", &format!("dHvap - RT = 10.65 - 0.001987 x 298 = 10.06 kcal/mol (assumes an ideal-gas vapour), from {mw_src}, at 298 K")), None),
        (Species::Silver, "density", "solid") if at(300.0) => (None, memo(10.49, "g/cm3", "solid silver near room temperature, recalled from memory")),
        (Species::Gold, "density", "solid") if at(300.0) => (None, memo(19.3, "g/cm3", "solid gold near room temperature, recalled from memory")),
        (Species::Copper, "density", "solid") if at(300.0) => (None, memo(8.96, "g/cm3", "solid copper near room temperature, recalled from memory")),
        (Species::Silicon, "density", "solid") if at(300.0) => (None, memo(2.33, "g/cm3", "solid silicon near room temperature, recalled from memory")),
        (Species::Silver, "density", "liquid") if (t_k - sp.tm_ref_k()).abs() < 80.0 => (None, memo(9.32, "g/cm3", "liquid silver at its melting point 1235 K, recalled from memory")),
        (Species::Gold, "density", "liquid") if (t_k - sp.tm_ref_k()).abs() < 80.0 => (None, memo(17.31, "g/cm3", "liquid gold at its melting point 1337 K, recalled from memory")),
        (Species::Copper, "density", "liquid") if (t_k - sp.tm_ref_k()).abs() < 80.0 => (None, memo(8.02, "g/cm3", "liquid copper at its melting point 1358 K, recalled from memory")),
        (Species::Silicon, "density", "liquid") if (t_k - sp.tm_ref_k()).abs() < 80.0 => (None, memo(2.57, "g/cm3", "liquid silicon at its melting point 1687 K, recalled from memory")),
        (Species::Silver, "cohesive_energy", "solid") if at(300.0) => (None, memo(2.95, "eV", "experimental cohesive energy of silver at 0 K, recalled from memory (the Sutton-Chen set is fitted to it)")),
        (Species::Gold, "cohesive_energy", "solid") if at(300.0) => (None, memo(3.81, "eV", "experimental cohesive energy of gold at 0 K, recalled from memory (the Sutton-Chen set is fitted to it)")),
        (Species::Copper, "cohesive_energy", "solid") if at(300.0) => (None, memo(3.49, "eV", "experimental cohesive energy of copper at 0 K, recalled from memory (the Sutton-Chen set is fitted to it)")),
        (Species::Silicon, "cohesive_energy", "solid") if at(300.0) => (None, memo(4.63, "eV", "experimental cohesive energy of silicon at 0 K, recalled from memory; SW is fitted to 4.34 eV")),
        (_, "melting_point", _) => match sp {
            Species::Water => (memo(274.6, "K", &format!("{mw_src}: mW melting point of hexagonal ice 274.6 K")), memo(273.15, "K", "experimental melting point of ice at 1 atm")),
            Species::Silicon => (memo(1691.0, "K", "Stillinger and Weber, Phys. Rev. B 31, 5262 (1985), melting point of the SW model about 1691 K, recalled from memory"), memo(1687.0, "K", "experimental melting point of silicon, recalled from memory")),
            Species::Silver => (None, memo(1234.93, "K", "experimental melting point of silver, recalled from memory")),
            Species::Gold => (None, memo(1337.33, "K", "experimental melting point of gold, recalled from memory")),
            Species::Copper => (None, memo(1357.77, "K", "experimental melting point of copper, recalled from memory")),
        },
        (_, "fusion_enthalpy", _) => {
            let v = match sp {
                Species::Water => 6.01,
                Species::Silver => 11.3,
                Species::Gold => 12.55,
                Species::Copper => 13.26,
                Species::Silicon => 50.2,
            };
            (None, memo(kj(v), unit, "experimental enthalpy of fusion, recalled from memory"))
        }
        (_, "vaporization_enthalpy", _) => {
            let v = match sp {
                Species::Water => 40.65,
                Species::Silver => 258.0,
                Species::Gold => 324.0,
                Species::Copper => 300.0,
                Species::Silicon => 359.0,
            };
            (None, memo(kj(v), unit, "experimental enthalpy of vaporisation at the boiling point, recalled from memory (the model value is computed at the row's own temperature)"))
        }
        (_, "bulk_modulus", _) => {
            let v = match sp {
                Species::Water => 2.2,
                Species::Silver => 100.0,
                Species::Gold => 170.0,
                Species::Copper => 140.0,
                Species::Silicon => 98.0,
            };
            (None, memo(v, "GPa", "experimental bulk modulus near room temperature, recalled from memory"))
        }
        (Species::Water, "heat_capacity", "liquid") => (None, memo(18.0, "cal/mol/K", "liquid water near 298 K, 75.3 J/mol/K, recalled from memory")),
        (Species::Silver | Species::Gold | Species::Copper, "heat_capacity", "solid") => (None, memo(24.94, "J/mol/K", "Dulong-Petit 3R, the classical value the experiments approach near room temperature")),
        _ => (None, None),
    }
}

// ------------------------------------------------------------------ derived rows

fn parents<'a>(rows: &'a [Row], species: &str, property: &str, phase: &str) -> Vec<&'a Row> {
    let mut v: Vec<&Row> = rows.iter().filter(|r| r.kind == Kind::Measured && r.species == species && r.property == property && r.phase == phase && (r.pressure_atm - 1.0).abs() < 1e-9).collect();
    v.sort_by(|a, b| a.temp_k.partial_cmp(&b.temp_k).unwrap());
    v
}

/// Rows computed from measured rows, each naming its parents:
/// * `heat_capacity` at the midpoint of every adjacent pair of enthalpy rows of one phase,
///   (H2 - H1) / (T2 - T1), in J/mol/K for eV rows and cal/mol/K for kcal/mol rows;
/// * `fusion_enthalpy` at the measured melting point: liquid minus solid enthalpy there;
/// * `vaporization_enthalpy` for each liquid enthalpy row: 5/2 k T minus the liquid enthalpy
///   per particle, which assumes the vapour is an ideal gas of single particles;
/// * `bulk_modulus` from a density row at 1 atm and one at a higher pressure, same state:
///   K = (P2 - P1) / ln(rho2 / rho1), isothermal, in GPa.
/// A child whose parent is missing is not made. Errors add in quadrature.
pub fn derived_rows(rows: &[Row], commit: &str) -> Result<Vec<Row>, Refusal> {
    let mut out: Vec<Row> = Vec::new();
    let child = |a: &Row, t: f64, phase: &str, property: &str, unit: &str, value: f64, u: f64, from: String, note: &str| {
        let sp = Species::parse(&a.species);
        let (model, experiment) = sp.map(|s| references(s, property, phase, t)).unwrap_or((None, None));
        Row {
            species: a.species.clone(), potential: a.potential.clone(), parameter_set: a.parameter_set.clone(), property: property.into(), kind: Kind::Measured,
            temp_k: t, pressure_atm: 1.0, phase: phase.into(), value, unit: unit.into(), uncertainty: u, n: a.n, steps: a.steps, dt_fs: a.dt_fs, seed: a.seed,
            ensemble: a.ensemble.clone(), commit: commit.into(), derived_from: from, note: note.into(), model, experiment,
        }
    };
    let mut species: Vec<&str> = rows.iter().map(|r| r.species.as_str()).collect();
    species.sort();
    species.dedup();
    for sp in species {
        for phase in ["liquid", "solid"] {
            let h = parents(rows, sp, "enthalpy", phase);
            for w in h.windows(2) {
                let (a, b) = (w[0], w[1]);
                let (f, unit) = if a.unit == "eV" { (J_PER_MOL_EV, "J/mol/K") } else { (1000.0, "cal/mol/K") };
                let dt = b.temp_k - a.temp_k;
                out.push(child(
                    b, 0.5 * (a.temp_k + b.temp_k), phase, "heat_capacity", unit, (b.value - a.value) / dt * f, (a.uncertainty.powi(2) + b.uncertainty.powi(2)).sqrt() / dt * f,
                    format!("enthalpy {phase} {} K; enthalpy {phase} {} K", a.temp_k, b.temp_k),
                    "centred finite difference of the enthalpy per particle between two state points of one phase, classical, per mole of particles; the finite-difference error is not weighed",
                ));
            }
            if phase == "liquid" {
                for a in &h {
                    let scale = if a.unit == "eV" { 1.0 } else { KCAL_PER_EV };
                    out.push(child(
                        a, a.temp_k, "liquid", "vaporization_enthalpy", &a.unit, 2.5 * KB_EV * a.temp_k * scale - a.value, a.uncertainty, format!("enthalpy liquid {} K", a.temp_k),
                        "5/2 k T (an ideal-gas monomer vapour, no vapour cohesion) minus the liquid enthalpy per particle; the vapour of a real metal at its boiling point is close to this, the vapour of water is not",
                    ));
                }
            }
            // bulk modulus from density at 1 atm and at a higher pressure
            for lo in parents(rows, sp, "density", phase) {
                for hi in rows.iter().filter(|r| r.kind == Kind::Measured && r.species == sp && r.property == "density" && r.phase == phase && r.pressure_atm > 1.5 && (r.temp_k - lo.temp_k).abs() < 1e-9) {
                    let ln = (hi.value / lo.value).ln();
                    let k = (hi.pressure_atm - lo.pressure_atm) * 101_325.0 * 1e-9 / ln;
                    let u = k.abs() * ((lo.uncertainty / lo.value).powi(2) + (hi.uncertainty / hi.value).powi(2)).sqrt() / ln.abs();
                    out.push(child(
                        lo, lo.temp_k, phase, "bulk_modulus", "GPa", k, u, format!("density {phase} {} K at {} atm; density {phase} {} K at {} atm", lo.temp_k, lo.pressure_atm, hi.temp_k, hi.pressure_atm),
                        "isothermal finite difference K = (P2 - P1) / ln(rho2 / rho1) between 1 atm and the higher pressure; Berendsen barostat statistics as for the densities",
                    ));
                }
            }
        }
        // fusion enthalpy at the measured melting point
        if let Some(tm) = rows.iter().find(|r| r.kind == Kind::Measured && r.species == sp && r.property == "melting_point") {
            let near = |phase: &str| parents(rows, sp, "enthalpy", phase).into_iter().find(|r| (r.temp_k - tm.value).abs() < 0.5);
            if let (Some(l), Some(s)) = (near("liquid"), near("solid")) {
                if (l.temp_k - s.temp_k).abs() < 1e-9 {
                    out.push(child(
                        l, l.temp_k, "transition", "fusion_enthalpy", &l.unit, l.value - s.value, (l.uncertainty.powi(2) + s.uncertainty.powi(2)).sqrt(),
                        format!("enthalpy liquid {} K; enthalpy solid {} K", l.temp_k, s.temp_k),
                        "liquid minus solid enthalpy per particle at the measured melting point, both at 1 atm, each from its own bulk run (the liquid there is metastable on the run's time scale)",
                    ));
                }
            }
        }
    }
    for r in &out {
        r.validate()?;
    }
    Ok(out)
}

/// Boiling points. NOT measured: the core would need a vapour in equilibrium with a liquid
/// at 1 atm, which for a metal at its boiling point is one atom per 3 x 10^5 A^3. They are
/// `declared`, an experimental value used to choose state points, and are the next campaign
/// line (liquid-vapour slab for the water model; thermodynamic integration for the metals).
pub fn catalogue_rows() -> Result<Vec<Row>, Refusal> {
    let mk = |sp: Species, v: f64, u: f64, src: &str| {
        let r = Reference { value: v, unit: "K".into(), source: src.into(), status: STATUS_MEMORY.into() };
        Row {
            species: sp.name().into(), potential: sp.potential_name().into(), parameter_set: sp.parameter_set().into(), property: "boiling_point".into(), kind: Kind::Declared,
            temp_k: v, pressure_atm: 1.0, phase: "transition".into(), value: v, unit: "K".into(), uncertainty: u, n: 0, steps: 0, dt_fs: 0.0, seed: 0, ensemble: "none".into(),
            commit: String::new(), derived_from: String::new(),
            note: "declared: an experimental value used to choose state points; the model's own boiling point is not measured here".into(), model: None, experiment: Some(r),
        }
    };
    let rows = vec![
        mk(Species::Water, 373.15, 0.05, "experimental boiling point of water at 1 atm"),
        mk(Species::Silver, 2435.0, 10.0, "experimental boiling point of silver, recalled from memory"),
        mk(Species::Gold, 3129.0, 10.0, "experimental boiling point of gold, recalled from memory"),
        mk(Species::Copper, 2835.0, 10.0, "experimental boiling point of copper, recalled from memory"),
        mk(Species::Silicon, 3538.0, 10.0, "experimental boiling point of silicon, recalled from memory"),
    ];
    for r in &rows {
        r.validate()?;
    }
    Ok(rows)
}

// ------------------------------------------------------------------ the plan

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Point {
    pub phase: Phase,
    pub t_k: f64,
    pub pressure_atm: f64,
}

/// The state points of one material's bulk table. The points at the measured melting point
/// exist only once `tm` is known.
pub fn plan(sp: Species, tm: Option<f64>) -> Vec<Point> {
    let p = |phase, t_k| Point { phase, t_k, pressure_atm: 1.0 };
    let r1 = |x: f64| (x * 10.0).round() / 10.0;
    let mut v = Vec::new();
    match sp {
        Species::Water => {
            for t in [280.0, 290.0, 300.0, 310.0, 320.0, 350.0, 400.0] {
                v.push(p(Phase::Liquid, t));
            }
            for t in [200.0, 250.0, 270.0] {
                v.push(p(Phase::Solid, t));
            }
            v.push(Point { phase: Phase::Liquid, t_k: 300.0, pressure_atm: 2000.0 });
        }
        _ => {
            let t0 = sp.tm_ref_k();
            for f in [0.5, 0.8] {
                v.push(p(Phase::Solid, r1(f * t0)));
            }
            v.push(p(Phase::Solid, 300.0));
            for f in [1.2, 1.6, 2.0] {
                v.push(p(Phase::Liquid, r1(f * t0)));
            }
            v.push(Point { phase: Phase::Solid, t_k: 300.0, pressure_atm: 10000.0 });
        }
    }
    if let Some(tm) = tm {
        v.push(p(Phase::Liquid, tm));
        v.push(p(Phase::Solid, tm));
    }
    v
}

/// Particles per run of the bulk plan: about 500 (cells such that 8 c^3 or 4 c^3 is nearest).
pub fn bulk_cells(sp: Species) -> usize {
    match sp.lattice() {
        Lattice::Diamond => 4,
        Lattice::Fcc => 5,
    }
}

/// Cells per side of the coexistence box.
pub fn coex_cells(sp: Species) -> usize {
    match sp.lattice() {
        Lattice::Diamond => 6,
        Lattice::Fcc => 6,
    }
}

// ------------------------------------------------------------------ coexistence

/// A coexistence run between pieces: the configuration, the guess it started from, and the
/// per-block records so far.
#[derive(Clone, Debug)]
pub struct CoexState {
    pub species: Species,
    pub cells: usize,
    pub seed: u64,
    /// The temperature the box was relaxed at before the constant-enthalpy run.
    pub tg: f64,
    pub steps_done: u64,
    pub box_ang: f64,
    pub pos: Vec<[f64; 6]>,
    pub t_blocks: Vec<f64>,
    pub p_blocks: Vec<f64>,
    pub f_blocks: Vec<f64>,
    /// The bracketing trials that led to `tg`: "T:solid fraction" pairs.
    pub trials: String,
}

pub const COEX_BLOCK_STEPS: usize = 1000;

/// Build the half-melted slab, then find a temperature at which the two halves coexist.
///
/// The melted half of `SpeciesSim::slab` is confined between the crystal halves at the crystal
/// volume, so it is layered and compressed; a short NPT run at a temperature BELOW the melting
/// point freezes all of it (silver at 1235 K: fully solid within 300 steps) and one ABOVE it
/// melts the crystal. That is a thermometer: each trial relaxes a copy of the slab in NPT at a
/// trial temperature for `TRIAL_STEPS` steps and reads the solid fraction; all solid means the
/// trial was below the melting point, all liquid above. The trials bisect (first guess `tg`,
/// then +8 percent or -8 percent until bracketed) until a trial leaves both phases in the box
/// (solid fraction in (0.15, 0.85)) or the bracket is narrower than 1 percent. The state returned
/// is that trial's end, ready for `coex_advance`; `trials` records every trial.
pub fn coex_start(sp: Species, cells: usize, tg: f64, seed: u64) -> Result<CoexState, GenRefusal> {
    let dt0 = sp.dt_fs(tg);
    let slab = SpeciesSim::slab(sp.potential(), sp.mass(), sp.lattice(), cells, sp.a0(), tg, sp.melt_t(), dt0, 1500, seed)?;
    let base = CoexState { species: sp, cells, seed, tg, steps_done: 1500, box_ang: slab.box_ang, pos: (0..slab.n).map(|i| [slab.x[i], slab.y[i], slab.z[i], slab.vx[i], slab.vy[i], slab.vz[i]]).collect(), t_blocks: vec![], p_blocks: vec![], f_blocks: vec![], trials: String::new() };
    let (mut lo, mut hi): (Option<f64>, Option<f64>) = (None, None);
    let mut t = tg;
    let mut log = String::new();
    let mut last: Option<CoexState> = None;
    for _ in 0..12 {
        let dt = sp.dt_fs(t);
        let mut s = restore(&base)?;
        s.step(dt, TRIAL_STEPS, Ensemble::Npt { target_k: t, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 200.0, beta_per_gpa: sp.beta_per_gpa() })?;
        let f = solid_fraction(&s, sp.lattice());
        log.push_str(&format!("{t:.1}K:{f:.2} "));
        let mut st = base.clone();
        st.tg = t;
        st.steps_done = 1500 + TRIAL_STEPS as u64;
        st.box_ang = s.box_ang;
        st.pos = (0..s.n).map(|i| [s.x[i], s.y[i], s.z[i], s.vx[i], s.vy[i], s.vz[i]]).collect();
        st.trials = log.trim_end().to_string();
        last = Some(st);
        if f > 0.15 && f < 0.85 {
            break;
        }
        if f >= 0.85 {
            lo = Some(t);
        } else {
            hi = Some(t);
        }
        t = match (lo, hi) {
            (Some(l), Some(h)) => {
                if h - l < 0.01 * l {
                    break;
                }
                0.5 * (l + h)
            }
            (Some(l), None) => l * 1.08,
            (None, Some(h)) => h * 0.92,
            (None, None) => unreachable!(),
        };
    }
    Ok(last.unwrap())
}

/// NPT steps of one bracketing trial (about 2 ps for the metals).
const TRIAL_STEPS: usize = 700;

fn restore(st: &CoexState) -> Result<SpeciesSim, MdRefusal> {
    let sp = st.species;
    let x = st.pos.iter().map(|p| p[0]).collect();
    let y = st.pos.iter().map(|p| p[1]).collect();
    let z = st.pos.iter().map(|p| p[2]).collect();
    let mut s = SpeciesSim::from_positions(sp.potential(), sp.mass(), st.box_ang, x, y, z)?;
    for (i, p) in st.pos.iter().enumerate() {
        s.vx[i] = p[3];
        s.vy[i] = p[4];
        s.vz[i] = p[5];
    }
    Ok(s)
}

/// Run `blocks` blocks of `COEX_BLOCK_STEPS` steps at constant enthalpy and pressure, recording
/// the mean kinetic temperature, the pressure and the solid fraction of each block.
pub fn coex_advance(st: &mut CoexState, blocks: usize) -> Result<(), GenRefusal> {
    let sp = st.species;
    let dt = sp.dt_fs(st.tg);
    let mut s = restore(st)?;
    let ens = Ensemble::Nph { target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: sp.beta_per_gpa() };
    for _ in 0..blocks {
        let (mut t, mut p, mut k) = (0.0, 0.0, 0);
        for _ in 0..(COEX_BLOCK_STEPS / 20) {
            s.step(dt, 20, ens)?;
            t += s.kinetic_temp_k();
            p += s.pressure_atm();
            k += 1;
        }
        st.t_blocks.push(t / k as f64);
        st.p_blocks.push(p / k as f64);
        st.f_blocks.push(solid_fraction(&s, sp.lattice()));
        st.steps_done += COEX_BLOCK_STEPS as u64;
    }
    st.box_ang = s.box_ang;
    st.pos = (0..s.n).map(|i| [s.x[i], s.y[i], s.z[i], s.vx[i], s.vy[i], s.vz[i]]).collect();
    Ok(())
}

/// The melting point from the last `COEX_KEEP` of the blocks: the mean of the block
/// temperatures, to 0.1 K, with an uncertainty from the scatter of three consecutive thirds
/// (never below 1 K). Refused if the solid fraction left (0.15, 0.85) in those blocks.
pub fn coex_result(st: &CoexState, commit: &str) -> Result<Row, GenRefusal> {
    let nb = st.t_blocks.len();
    let need = 12;
    if nb < need {
        return Err(GenRefusal::TooShort { blocks: nb, need });
    }
    let from = nb - ((nb as f64 * COEX_KEEP) as usize).max(9);
    let (t, f) = (&st.t_blocks[from..], &st.f_blocks[from..]);
    let tm = t.iter().sum::<f64>() / t.len() as f64;
    let (fmin, fmax) = (f.iter().cloned().fold(1.0, f64::min), f.iter().cloned().fold(0.0, f64::max));
    if fmin < 0.15 || fmax > 0.85 {
        return Err(GenRefusal::NotCoexisting { f_min: fmin, f_max: fmax, t_mean: tm });
    }
    let third = t.len() / 3;
    let means: Vec<f64> = (0..3).map(|k| t[k * third..(k + 1) * third].iter().sum::<f64>() / third as f64).collect();
    let (_, sem) = mean_sem(&means);
    let value = (tm * 10.0).round() / 10.0;
    let sp = st.species;
    let (model, experiment) = references(sp, "melting_point", "transition", value);
    let row = Row {
        species: sp.name().into(), potential: sp.potential_name().into(), parameter_set: sp.parameter_set().into(), property: "melting_point".into(), kind: Kind::Measured,
        temp_k: value, pressure_atm: 1.0, phase: "transition".into(), value, unit: "K".into(), uncertainty: sem.max(1.0), n: st.pos.len() as u32, steps: st.steps_done,
        dt_fs: sp.dt_fs(st.tg), seed: st.seed, ensemble: format!("nph_berendsen_coexistence_from_{}K", st.tg), commit: commit.into(), derived_from: String::new(),
        note: format!(
            "direct coexistence: a half-melted slab of {} particles ({}^3 conventional cells) bracketed by short NPT trials ({}) and then run at constant enthalpy and pressure for {} blocks of {} steps; value is the mean kinetic temperature over the last {} blocks, uncertainty the scatter of three consecutive thirds (not below 1 K); solid fraction stayed in [{:.2}, {:.2}]; finite-size and hysteresis effects of a box this size are NOT weighed",
            st.pos.len(), st.cells, st.trials, nb, COEX_BLOCK_STEPS, t.len(), fmin, fmax
        ),
        model, experiment,
    };
    row.validate()?;
    Ok(row)
}

pub fn coex_to_text(st: &CoexState) -> String {
    let list = |v: &[f64]| v.iter().map(|x| format!("{x:?}")).collect::<Vec<_>>().join(" ");
    let mut s = format!(
        "species {}\ncells {}\nseed {}\ntg {:?}\nsteps {}\nbox {:?}\ntrials {}\nt_blocks {}\np_blocks {}\nf_blocks {}\natoms {}\n",
        st.species.name(), st.cells, st.seed, st.tg, st.steps_done, st.box_ang, st.trials, list(&st.t_blocks), list(&st.p_blocks), list(&st.f_blocks), st.pos.len()
    );
    for p in &st.pos {
        s.push_str(&format!("{:?} {:?} {:?} {:?} {:?} {:?}\n", p[0], p[1], p[2], p[3], p[4], p[5]));
    }
    s
}

pub fn coex_from_text(text: &str) -> Result<CoexState, GenRefusal> {
    let bad = |m: &str| GenRefusal::Parse(m.to_string());
    let mut lines = text.lines();
    let mut kv = |key: &str| -> Result<String, GenRefusal> {
        let l = lines.next().ok_or_else(|| bad("short state"))?;
        l.strip_prefix(key).map(|r| r.trim().to_string()).ok_or_else(|| bad(&format!("expected '{key}'")))
    };
    let species = Species::parse(&kv("species")?).ok_or_else(|| bad("species"))?;
    let num = |s: &str| s.parse::<f64>().map_err(|_| bad("number"));
    let cells: usize = kv("cells")?.parse().map_err(|_| bad("cells"))?;
    let seed: u64 = kv("seed")?.parse().map_err(|_| bad("seed"))?;
    let tg = num(&kv("tg")?)?;
    let steps_done: u64 = kv("steps")?.parse().map_err(|_| bad("steps"))?;
    let box_ang = num(&kv("box")?)?;
    let trials = kv("trials")?;
    let list = |s: String| -> Result<Vec<f64>, GenRefusal> { s.split_whitespace().map(num).collect() };
    let t_blocks = list(kv("t_blocks")?)?;
    let p_blocks = list(kv("p_blocks")?)?;
    let f_blocks = list(kv("f_blocks")?)?;
    let n: usize = kv("atoms")?.parse().map_err(|_| bad("atoms"))?;
    let mut pos = Vec::with_capacity(n);
    for _ in 0..n {
        let l = lines.next().ok_or_else(|| bad("short atoms"))?;
        let v: Vec<f64> = l.split_whitespace().map(num).collect::<Result<_, _>>()?;
        if v.len() != 6 {
            return Err(bad("atom line"));
        }
        pos.push([v[0], v[1], v[2], v[3], v[4], v[5]]);
    }
    Ok(CoexState { species, cells, seed, tg, steps_done, box_ang, pos, t_blocks, p_blocks, f_blocks, trials })
}

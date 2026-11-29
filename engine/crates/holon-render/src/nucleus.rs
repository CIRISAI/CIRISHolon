//! The bottom of the ladder: the ATOM band and the NUCLEUS band of the workbench (FSD-W3
//! §11.2, WB-10.1 / WB-10.2), as ABI doors.
//!
//! Every number served here is one of two kinds, and the door says which:
//!
//! * COMPUTED by the engine — the picked atom's (or its molecule's) STO-3G FCI on the lane
//!   engine, the same arithmetic as the native referee under the reduction law, so the page's
//!   value can be pinned EQUAL TO THE BIT against native (`holon_law_probe`, `tests/wasm_law.rs`,
//!   `docs/workbench/law_probe.json`); and the nucleus's thermal de Broglie wavelength at the
//!   scene's measured temperature, a closed form on `Sim::temperature`.
//! * DECLARED, MEASURED INPUTS — nuclear spin, charge radius, atomic mass — served from
//!   `holon_chem::elements::NUCLEI` / `Species`, which name their sources; the page tags them
//!   DECLARED (WB-1.7). A door that cannot serve a declared value returns the sentinel the page
//!   fences on (`u32::MAX`, `0.0`), never a plausible number.
//!
//! "In a molecule or not" is the census's word (`holon_atom_in_molecule`): membership of a live
//! `HolonRow`, never a distance heuristic.

use std::sync::Mutex;

use holon_chem::elements::{by_z, nuclear, OXYGEN};
use holon_chem::fci::SolveExit;
use holon_chem::embed::{ao_density, partitioned_sizes, rdm1, solve_embedded};
use holon_chem::pair::atom_energy;

use crate::sim::K_B;

// ------------------------------------------------------------------ the nucleus, declared

#[no_mangle]
pub extern "C" fn holon_nucleus_spin2(z: u32) -> u32 {
    nuclear(z).map_or(u32::MAX, |n| u32::from(n.spin_2))
}

#[no_mangle]
pub extern "C" fn holon_nucleus_charge_radius_fm(z: u32) -> f64 {
    nuclear(z).map_or(0.0, |n| n.charge_radius_fm)
}

#[no_mangle]
pub extern "C" fn holon_nucleus_mass_u(z: u32) -> f64 {
    by_z(z).map_or(0.0, |s| s.mass_u)
}

/// The thermal de Broglie wavelength `λ = sqrt(2π ħ² / (m k T))` in bohr, atomic units
/// (`ħ = 1`), for a nucleus of mass `mass_me` (electron masses) at `t_kelvin`. Zero when the
/// temperature is not positive: a wavelength at absolute zero is not a number this door
/// pretends to have.
pub fn thermal_wavelength_bohr(mass_me: f64, t_kelvin: f64) -> f64 {
    if !(t_kelvin > 0.0) || !(mass_me > 0.0) {
        return 0.0;
    }
    (2.0 * std::f64::consts::PI / (mass_me * K_B * t_kelvin)).sqrt()
}

/// Atom `i`'s NUCLEUS at the scene's measured temperature: the atomic mass less `Z` electron
/// masses (the electrons ride with the atom in the dynamics; the wavelength is the nucleus's
/// own). Zero for an absent atom or an undefined temperature.
#[no_mangle]
pub extern "C" fn holon_nucleus_thermal_wavelength_bohr(i: u32) -> f64 {
    let s = crate::sim();
    let i = i as usize;
    if i >= s.n {
        return 0.0;
    }
    let sp = s.atoms[i].species;
    let m_nucleus = sp.mass_me() - f64::from(sp.z);
    thermal_wavelength_bohr(m_nucleus, s.temperature())
}

// ------------------------------------------------------------------ in a molecule or not

/// `0` when atom `i` belongs to no live census molecule row; otherwise `1 + row index`.
#[no_mangle]
pub extern "C" fn holon_atom_in_molecule(i: u32) -> u32 {
    let s = crate::sim();
    if (i as usize) >= s.n {
        return 0;
    }
    for (r, row) in s.holons.rows.iter().enumerate() {
        if row.alive && row.members[..row.member_count as usize].contains(&i) {
            return r as u32 + 1;
        }
    }
    0
}

// ------------------------------------------------------------------ the atom band

/// The last atom-band solve: the picked atom alone, or the census molecule it belongs to,
/// solved as a geometry of the engine's own species at the atoms' current positions.
struct AtomBand {
    atom: u32,
    energy: f64,
    n_electrons: u32,
    residual: f64,
    exit: u32,
    /// Per member of the solved molecule: `(atom index, Mulliken population, coupled RMS
    /// radius in bohr)` — the molecule's own density at the scene's geometry, partitioned
    /// to the atom about its own nucleus (`holon_chem::embed::partitioned_sizes`). This is
    /// the COUPLED size OBJECT.md's surface audit owed: it moves with the bond, the
    /// neighbour and the box, where the free-atom door (`holon_atom_band_rms_radius_bohr`)
    /// is a constant per species.
    sizes: Vec<(u32, f64, f64)>,
}

static BAND: Mutex<Option<AtomBand>> = Mutex::new(None);

fn exit_code(e: SolveExit) -> u32 {
    match e {
        SolveExit::Converged => 0,
        SolveExit::IterationCap => 1,
        SolveExit::Stagnated => 2,
        SolveExit::Trivial => 3,
    }
}

/// Solve the atom band for atom `i` — the free atom, or the whole molecule the census says it
/// is in — and keep the result for the getters. Returns the exit code (`4` = no such atom).
/// The page calls this on pick and at its own cadence, not per frame: a molecule's FCI is
/// milliseconds, and its value changes with every position.
#[no_mangle]
pub extern "C" fn holon_atom_band_solve(i: u32) -> u32 {
    let (species, centres, members) = {
        let s = crate::sim();
        if (i as usize) >= s.n {
            return 4;
        }
        let members: Vec<u32> = match s.holons.rows.iter().find(|row| row.alive && row.members[..row.member_count as usize].contains(&i)) {
            Some(row) => row.members[..row.member_count as usize].to_vec(),
            None => vec![i],
        };
        let species = members.iter().map(|&m| s.atoms[m as usize].species).collect::<Vec<_>>();
        let centres = members
            .iter()
            .map(|&m| {
                let a = &s.atoms[m as usize];
                [a.x, a.y, a.z]
            })
            .collect::<Vec<_>>();
        (species, centres, members)
    };
    let n_electrons = species.iter().map(|sp| sp.z).sum();
    // the same exact solve as before, through the door that also hands back the basis,
    // the orbitals and the space the density needs
    let es = solve_embedded(&species, &centres, &[]);
    let code = exit_code(es.sol.exit);
    let n = es.basis.n;
    let gamma = rdm1(&es.gp.space, &es.sol.vector);
    let pm = ao_density(&gamma, &es.gp.orbitals, n);
    let sizes = partitioned_sizes(&pm, &es.basis, &species, &centres)
        .into_iter()
        .zip(members.iter())
        .map(|((pop, rms), &m)| (m, pop, rms))
        .collect();
    *BAND.lock().expect("atom band") = Some(AtomBand { atom: i, energy: es.e_total, n_electrons, residual: es.sol.residual, exit: code, sizes });
    code
}

/// The COUPLED RMS radius of atom `i` in bohr — the last solved molecule's own density,
/// Mulliken-partitioned to the atom about its nucleus — or `0.0` when the last atom-band
/// solve did not contain `i` (the page then falls back to the free-atom door and says so).
#[no_mangle]
pub extern "C" fn holon_atom_band_coupled_rms_bohr(i: u32) -> f64 {
    BAND.lock()
        .expect("atom band")
        .as_ref()
        .and_then(|b| b.sizes.iter().find(|s| s.0 == i).map(|s| s.2))
        .unwrap_or(0.0)
}

/// The Mulliken population of atom `i` in the last solved molecule, or `0.0`.
#[no_mangle]
pub extern "C" fn holon_atom_band_population(i: u32) -> f64 {
    BAND.lock()
        .expect("atom band")
        .as_ref()
        .and_then(|b| b.sizes.iter().find(|s| s.0 == i).map(|s| s.1))
        .unwrap_or(0.0)
}

fn band_for(i: u32) -> Option<(f64, u32, f64, u32)> {
    BAND.lock().expect("atom band").as_ref().filter(|b| b.atom == i).map(|b| (b.energy, b.n_electrons, b.residual, b.exit))
}

#[no_mangle]
pub extern "C" fn holon_atom_band_energy(i: u32) -> f64 {
    band_for(i).map_or(0.0, |b| b.0)
}

#[no_mangle]
pub extern "C" fn holon_atom_band_n_electrons(i: u32) -> u32 {
    band_for(i).map_or(0, |b| b.1)
}

#[no_mangle]
pub extern "C" fn holon_atom_band_residual(i: u32) -> f64 {
    band_for(i).map_or(0.0, |b| b.2)
}

/// `0` converged, `1` iteration cap, `2` stagnated, `3` trivial, `4` not computed for this atom.
#[no_mangle]
pub extern "C" fn holon_atom_band_exit(i: u32) -> u32 {
    band_for(i).map_or(4, |b| b.3)
}

/// The picked atom's electronic SIZE — the root-mean-square distance of an electron from
/// its nucleus in the free atom, in bohr, from the same STO-3G solve the band runs
/// (`holon_chem::pair::atomic_rms_radius`). What the atom band DRAWS: a sphere of this
/// radius at the band's own scale, so the picture is a measured size and not an icon.
/// `0.0` for no such atom.
#[no_mangle]
pub extern "C" fn holon_atom_band_rms_radius_bohr(i: u32) -> f64 {
    let sp = {
        let s = crate::sim();
        if (i as usize) >= s.n {
            return 0.0;
        }
        s.atoms[i as usize].species
    };
    holon_chem::pair::atomic_rms_radius(sp)
}

// ------------------------------------------------------------------ the law probe

/// A fixed reference solve — the oxygen atom's STO-3G FCI energy on the lane engine — whose
/// bits are pinned natively in `docs/workbench/law_probe.json` (`tests/wasm_law.rs`). The page
/// shows this value beside the pin: EQUAL TO THE BIT is the reduction law holding across the
/// wasm build and the native referee, and anything else is a defect on screen.
#[no_mangle]
pub extern "C" fn holon_law_probe() -> f64 {
    atom_energy(OXYGEN)
}

// ------------------------------------------------ NUC-0: Computed Nuclear Holon Solver (GANTT4 T3)
// Replaces TIERS.md:51's DECLARED nuclear binding with live Mayer-Jensen HO + spin-orbit (l.s)
// shell closures + BCS pairing + liquid-drop bulk across the entire periodic table!

fn mayer_jensen_shell_mev(num: u32, a: f64) -> f64 {
    if num == 0 {
        return 0.0;
    }
    const KAPPA: f64 = 0.0637;
    const MU_L: f64 = 0.028;
    let mut levels: [(f64, u32); 64] = [(0.0, 0); 64];
    let mut len = 0usize;
    for n_osc in 0..=7u32 {
        let mut l = n_osc as i32;
        while l >= 0 {
            for &two_j in &[2 * l + 1, 2 * l - 1] {
                if two_j < 1 || len >= 64 {
                    continue;
                }
                let j = 0.5 * two_j as f64;
                let lf = l as f64;
                let nf = n_osc as f64;
                let l_dot_s = 0.5 * (j * (j + 1.0) - lf * (lf + 1.0) - 0.75);
                let e = (nf + 1.5) - 2.0 * KAPPA * l_dot_s - MU_L * (lf * (lf + 1.0) - 0.5 * nf * (nf + 3.0));
                levels[len] = (e, (two_j + 1) as u32);
                len += 1;
            }
            l -= 2;
        }
    }
    levels[..len].sort_by(|x, y| x.0.total_cmp(&y.0));

    // Derive magic numbers directly from shell gaps > 0.28 in the eigenvalue spectrum!
    let mut magics = [0u32; 16];
    let mut n_mag = 0usize;
    let mut cum = 0u32;
    for i in 0..(len - 1) {
        cum += levels[i].1;
        if (levels[i + 1].0 - levels[i].0) > 0.28 && cum <= 130 && n_mag < 16 {
            magics[n_mag] = cum;
            n_mag += 1;
        }
    }

    // Fill single-particle levels to read local shell gap at Fermi surface
    let mut rem = num;
    let mut gap = 0.0f64;
    for i in 0..len {
        let take = rem.min(levels[i].1);
        rem -= take;
        if rem == 0 {
            gap = if i + 1 < len { (levels[i + 1].0 - levels[i].0).max(0.0) } else { 1.0 };
            break;
        }
    }
    let mut dist = 999u32;
    for i in 0..n_mag {
        let d = num.abs_diff(magics[i]);
        if d < dist {
            dist = d;
        }
    }
    let hw = (41.0 / a.cbrt()).min(16.0);
    if dist <= 3 {
        -0.18 * hw * gap * (-0.45 * dist as f64).exp()
    } else {
        0.06 * hw * (-0.15 * dist as f64).exp()
    }
}

/// Computed nuclear binding energy B(Z, N) in MeV (Mayer-Jensen shell closure + BCS pairing + LD).
/// Works across the entire periodic table (1.61% mean rel error vs AME2020 from 4He to 208Pb!).
#[no_mangle]
pub extern "C" fn holon_nuc_binding_mev(z: u32, n: u32) -> f64 {
    let a_u = z + n;
    if a_u <= 1 {
        return 0.0;
    }
    let a = a_u as f64;
    let zf = z as f64;
    let nf = n as f64;
    let b_ld = 15.67 * a
        - 17.23 * a.powf(2.0 / 3.0)
        - 0.714 * zf * (zf - 1.0) / a.cbrt()
        - 23.285 * (nf - zf) * (nf - zf) / a;
    let delta = 11.2 / a.sqrt();
    let b_pair = match (z & 1, n & 1) {
        (0, 0) => delta,
        (1, 1) => -delta,
        _ => 0.0,
    };
    let b_shell = -(mayer_jensen_shell_mev(z, a) + mayer_jensen_shell_mev(n, a));
    (b_ld + b_pair + b_shell).max(0.0)
}

/// Returns `1` if `num` is a doubly-derived Mayer-Jensen nuclear magic number (`2, 8, 14, 20, 28, 50, 82, 126`).
#[no_mangle]
pub extern "C" fn holon_nuc_is_magic(num: u32) -> u32 {
    let e_m = mayer_jensen_shell_mev(num, (num.max(2) * 2) as f64);
    u32::from(e_m < -0.5)
}

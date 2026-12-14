//! The frame's counts at the cell's own length.
//!
//! The step, three cells, holds one word counted whole, four bits: its width is
//! `cellWidth (log 16) = 4 sqrt(ln 2)` Planck lengths (`lean/CIRISHolon/ClosedGroup.lean`,
//! theorem `cell_of_sixteen`), so the cell is a third of it, `4 sqrt(ln 2) / 3 = 1.1100728...`
//! Planck lengths, and a frame, one cell at light's speed, is the same number of Planck times.
//!
//! [`crate::frame`] counts in Planck lengths and Planck times: that is the set the record has
//! carried (`conformance/omega/FRAME_SUMMARY.txt`, its first block), and `frame.rs` is pinned by
//! digest in the registry, so it stays as it is. This module recomputes every length and time
//! count from the cell's own length, and the quantities that do not depend on the cell from
//! the cell's own set, so a test can hold the two sets against each other: every count differs
//! by exactly [`cell_in_planck_lengths`], every cell-free quantity by nothing.

use crate::frame::{frames_until_fraction, Summary, Universe, C_M_S, JULIAN_YEAR_S, MEGAPARSEC_M, PLANCK_LENGTH_M, PLANCK_TIME_S};

/// The cell in Planck lengths, `4 sqrt(ln 2) / 3` (`ClosedGroup.lean`, `cell_of_sixteen`: the
/// step of three cells is `4 sqrt(ln 2)` Planck lengths wide). The one place it is formed.
/// The double is `0x3ff1c2dbb6413385` = `1.1100728148769303`.
pub fn cell_in_planck_lengths() -> f64 {
    4.0 * std::f64::consts::LN_2.sqrt() / 3.0
}

/// A length in Planck lengths, in cells at the cell's own length.
pub fn in_cells(planck_lengths: f64) -> f64 {
    planck_lengths / cell_in_planck_lengths()
}

/// A time in Planck times, in frames at the cell's own length.
pub fn in_frames(planck_times: f64) -> f64 {
    planck_times / cell_in_planck_lengths()
}

/// The frame's numbers with lengths in cells and times in frames at the cell's own length.
/// Units are in the field names.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CellSummary {
    /// The cell in Planck lengths.
    pub cell_over_planck: f64,
    /// The cell, metres.
    pub cell_m: f64,
    /// The frame, seconds: the cell's factor of Planck times.
    pub frame_s: f64,
    /// The horizon now, cells.
    pub n: f64,
    /// The horizon the universe approaches, cells.
    pub n_final: f64,
    pub age_frames: f64,
    pub to_090_frames: f64,
    pub to_099_frames: f64,
    pub to_0999_frames: f64,
    /// `Lambda x cell area`, the physical `Lambda` times the cell's own area.
    pub lambda_cell_units: f64,
    /// `3 / N^2` with `N` in cells: equals `lambda_cell_units`.
    pub three_over_n_final_sq: f64,
    // ---- cell-free, recomputed from the cell's own set ----
    pub n_over_n_final: f64,
    pub age_gyr: f64,
    pub to_090_gyr: f64,
    pub to_099_gyr: f64,
    pub to_0999_gyr: f64,
    pub n_frames_gyr: f64,
    /// A quarter of the final horizon's area in Planck areas, nats: `pi (cell N)^2`.
    pub capacity_nats: f64,
    pub written_fraction: f64,
    pub lambda_per_m2: f64,
    pub dark_energy_density_planck: f64,
}

/// The frame's numbers at the cell's own length, from the same `(H0, Omega_Lambda)`.
pub fn cell_summary(u: &Universe) -> CellSummary {
    let f = cell_in_planck_lengths();
    let cell_m = f * PLANCK_LENGTH_M;
    // the frame is the cell's factor of Planck times, as frame.rs counts frames in Planck times
    // (CODATA's l_P / t_P is c to its seventh figure, so `cell_m / c` would move the years at 1e-7)
    let frame_s = f * PLANCK_TIME_S;
    let h0_per_s = u.h0() * 1.0e3 / MEGAPARSEC_M;
    let n = C_M_S / (h0_per_s * cell_m);
    let n_final = n / u.omega_lambda().sqrt();
    let age = 2.0 * n_final / 3.0 * (n / n_final).atanh();
    let until = |x: f64| frames_until_fraction(n, n_final, x).unwrap_or(0.0);
    let (a, b, c) = (until(0.90), until(0.99), until(0.999));
    let gyr = |frames: f64| frames * frame_s / JULIAN_YEAR_S / 1.0e9;
    let lambda_per_m2 = 3.0 / (n_final * cell_m).powi(2);
    let n_planck = n * f;
    CellSummary {
        cell_over_planck: f,
        cell_m,
        frame_s,
        n,
        n_final,
        age_frames: age,
        to_090_frames: a,
        to_099_frames: b,
        to_0999_frames: c,
        lambda_cell_units: lambda_per_m2 * cell_m * cell_m,
        three_over_n_final_sq: 3.0 / (n_final * n_final),
        n_over_n_final: n / n_final,
        age_gyr: gyr(age),
        to_090_gyr: gyr(a),
        to_099_gyr: gyr(b),
        to_0999_gyr: gyr(c),
        n_frames_gyr: gyr(n_final),
        capacity_nats: std::f64::consts::PI * (f * n_final).powi(2),
        written_fraction: (n / n_final).powi(2),
        lambda_per_m2,
        dark_energy_density_planck: 3.0 / (8.0 * std::f64::consts::PI) * u.omega_lambda() / (n_planck * n_planck),
    }
}

/// The counts of both sets, `(name, Planck-unit value, cell's own value)`: the cell's own is
/// the Planck-unit value over the cell's factor (the cell and the frame: times it; `Lambda` in
/// cell units: times its square).
pub fn count_pairs(s: &Summary, c: &CellSummary) -> [(&'static str, f64, f64); 9] {
    [
        ("cell", s.cell_m, c.cell_m),
        ("frame", s.frame_s, c.frame_s),
        ("n", s.n, c.n),
        ("n_final", s.n_final, c.n_final),
        ("age", s.age_frames, c.age_frames),
        ("to_090", s.to_090_frames, c.to_090_frames),
        ("to_099", s.to_099_frames, c.to_099_frames),
        ("to_0999", s.to_0999_frames, c.to_0999_frames),
        ("lambda_cell_units", s.lambda_cell_units, c.lambda_cell_units),
    ]
}

/// The power of the cell's factor each count carries from the Planck-unit set to the cell's own.
pub fn count_power(name: &str) -> i32 {
    match name {
        "cell" | "frame" => 1,
        "lambda_cell_units" => 2,
        _ => -1,
    }
}

/// The cell-free quantities of both sets, `(name, Planck-unit value, cell's own value)`.
pub fn free_pairs(s: &Summary, c: &CellSummary) -> [(&'static str, f64, f64); 11] {
    [
        ("n_over_n_final", s.n_over_n_final, c.n_over_n_final),
        ("age_gyr", s.age_gyr, c.age_gyr),
        ("to_090_gyr", s.to_090_gyr, c.to_090_gyr),
        ("to_099_gyr", s.to_099_gyr, c.to_099_gyr),
        ("to_0999_gyr", s.to_0999_gyr, c.to_0999_gyr),
        ("n_frames_gyr", s.n_frames_gyr, c.n_frames_gyr),
        ("record_capacity", s.capacity_nats, c.capacity_nats),
        ("record_written_fraction", s.written_fraction, c.written_fraction),
        ("lambda_per_m2", s.lambda_per_m2, c.lambda_per_m2),
        ("dark_energy_density_planck", s.dark_energy_density_planck, c.dark_energy_density_planck),
        ("omega_lambda", s.omega_lambda, c.written_fraction),
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn universe() -> Universe {
        Universe::new(67.4, 0.685).unwrap()
    }

    #[test]
    fn the_cell_is_a_third_of_four_root_ln_two() {
        let f = cell_in_planck_lengths();
        assert_eq!(f.to_bits(), 0x3ff1c2dbb6413385);
        assert!(f > 1.1100 && f < 1.1101); // cell_sixteen_third
    }

    #[test]
    fn every_count_differs_by_the_cells_factor_and_nothing_else_does() {
        let u = universe();
        let (s, c) = (u.summary(), cell_summary(&u));
        let f = cell_in_planck_lengths();
        for (name, planck, own) in count_pairs(&s, &c) {
            let want = planck * f.powi(count_power(name));
            let rel = (own - want).abs() / want;
            assert!(rel < 8.0 * f64::EPSILON, "{name}: {own:e} against {want:e}, {rel:e}");
            assert!((own / planck - f.powi(count_power(name))).abs() < 8.0 * f64::EPSILON, "{name}");
        }
        for (name, planck, own) in free_pairs(&s, &c) {
            let rel = (own - planck).abs() / planck;
            assert!(rel < 8.0 * f64::EPSILON, "{name}: {own:e} against {planck:e}, {rel:e}");
            assert_eq!(format!("{own:.6e}"), format!("{planck:.6e}"), "{name} changed a printed digit");
        }
    }

    #[test]
    fn lambda_times_cell_area_is_three_over_n_squared_in_both_sets() {
        let u = universe();
        let (s, c) = (u.summary(), cell_summary(&u));
        let p = s.lambda_per_m2 * PLANCK_LENGTH_M * PLANCK_LENGTH_M;
        assert!((p - 3.0 / (s.n_final * s.n_final)).abs() / p < 8.0 * f64::EPSILON);
        assert!((p - s.lambda_cell_units).abs() / p < 8.0 * f64::EPSILON);
        assert!((c.lambda_cell_units - c.three_over_n_final_sq).abs() / c.lambda_cell_units < 8.0 * f64::EPSILON);
    }
}

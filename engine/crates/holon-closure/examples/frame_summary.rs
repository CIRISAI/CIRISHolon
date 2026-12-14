//! Prints the frame summary for (H0, Omega_Lambda), as `name = value unit` lines and as one
//! JSON object, so the registry's declaration can be generated from the engine.
//!
//! `cargo run -p holon-closure --example frame_summary [H0 [Omega_Lambda]]`
//! (defaults 67.4 and 0.685). Hand-written output; no dependencies.
//!
//! The first block is the Planck-unit set the record has carried: in it a cell is one Planck length
//! and a frame one Planck time. The second block is the same universe at the cell's own length,
//! `4 sqrt(ln 2) / 3` Planck lengths (`holon_closure::cell_length`, from `ClosedGroup.lean`
//! `cell_of_sixteen`): every count in cells and frames, and every cell-free quantity recomputed
//! from that set.

use holon_closure::cell_length::{cell_summary, count_pairs, free_pairs};
use holon_closure::frame::Universe;

fn main() {
    let args: Vec<f64> = std::env::args().skip(1).filter_map(|a| a.parse().ok()).collect();
    let h0 = args.first().copied().unwrap_or(67.4);
    let ol = args.get(1).copied().unwrap_or(0.685);
    let u = match Universe::new(h0, ol) {
        Ok(u) => u,
        Err(e) => {
            eprintln!("refused: {e}");
            std::process::exit(2);
        }
    };
    let s = u.summary();
    println!("# the Planck-unit set, the values the record has carried: in this block a cell is one Planck length and a frame one Planck time");
    let rows: [(&str, f64, &str); 21] = [
        ("h0", s.h0_km_s_mpc, "km/s/Mpc"),
        ("omega_lambda", s.omega_lambda, ""),
        ("cell", s.cell_m, "m"),
        ("frame", s.frame_s, "s"),
        ("n", s.n, "cells"),
        ("n_final", s.n_final, "cells"),
        ("n_over_n_final", s.n_over_n_final, ""),
        ("age", s.age_frames, "frames"),
        ("age_gyr", s.age_gyr, "Gyr"),
        ("to_090", s.to_090_frames, "frames"),
        ("to_090_gyr", s.to_090_gyr, "Gyr"),
        ("to_099", s.to_099_frames, "frames"),
        ("to_099_gyr", s.to_099_gyr, "Gyr"),
        ("to_0999", s.to_0999_frames, "frames"),
        ("to_0999_gyr", s.to_0999_gyr, "Gyr"),
        ("n_frames_gyr", s.n_frames_gyr, "Gyr"),
        ("record_capacity", s.capacity_nats, "nats"),
        ("record_written_fraction", s.written_fraction, ""),
        ("lambda_cell_units", s.lambda_cell_units, "cell^-2"),
        ("lambda_per_m2", s.lambda_per_m2, "m^-2"),
        ("dark_energy_density_planck", s.dark_energy_density_planck, "Planck units"),
    ];
    for (name, v, unit) in rows.iter() {
        println!("{name} = {v:.6e} {unit}");
    }
    let body: Vec<String> = rows.iter().map(|(n, v, _)| format!("\"{n}\": {v:.6e}")).collect();
    println!("{{{}}}", body.join(", "));

    // ---- the cell's own length ----
    let c = cell_summary(&u);
    println!("# at the cell's own length: the cell is 4 sqrt(ln 2) / 3 Planck lengths (ClosedGroup.lean, cell_of_sixteen), a frame the same number of Planck times; each count beside its Planck-unit value above");
    let own_rows: [(&str, f64, &str); 12] = [
        ("cell_over_planck", c.cell_over_planck, "Planck lengths"),
        ("cell_own", c.cell_m, "m"),
        ("frame_own", c.frame_s, "s"),
        ("n_own", c.n, "cells"),
        ("n_final_own", c.n_final, "cells"),
        ("age_own", c.age_frames, "frames"),
        ("to_090_own", c.to_090_frames, "frames"),
        ("to_099_own", c.to_099_frames, "frames"),
        ("to_0999_own", c.to_0999_frames, "frames"),
        ("lambda_cell_units_own", c.lambda_cell_units, "cell^-2"),
        ("three_over_n_final_own_sq", c.three_over_n_final_sq, "cell^-2"),
        ("n_final_own_x_cell", c.n_final * c.cell_over_planck, "Planck lengths"),
    ];
    for (name, v, unit) in own_rows.iter() {
        println!("{name} = {v:.6e} {unit}");
    }
    for (name, p, o) in count_pairs(&s, &c) {
        println!("# {name}: own / Planck-unit = {:.16e}", o / p);
    }
    println!("# cell-free, recomputed from the cell's own set; each equals its Planck-unit line above to every printed digit:");
    for (name, _, o) in free_pairs(&s, &c) {
        println!("{name}_own = {o:.6e}");
    }
    let body: Vec<String> = own_rows.iter().map(|(n, v, _)| format!("\"{n}\": {v:.6e}")).collect();
    println!("{{{}}}", body.join(", "));
}

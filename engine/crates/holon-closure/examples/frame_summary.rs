//! Prints the frame summary for (H0, Omega_Lambda), as `name = value unit` lines and as one
//! JSON object, so the registry's declaration can be generated from the engine.
//!
//! `cargo run -p holon-closure --example frame_summary [H0 [Omega_Lambda]]`
//! (defaults 67.4 and 0.685). Hand-written output; no dependencies.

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
        ("record_capacity", s.capacity_cells, "cells"),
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
}

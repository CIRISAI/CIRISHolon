//! Equilibrates the water rung's slab and writes `data/water_slab.txt`, the state the rung
//! starts from (so that it needs no relaxation on a phone): a lattice of random molecules,
//! quenched under a strong bath, then 20 ps at 2.5 fs under a 0.5 ps bath at 300 K, with the
//! molecule whose hydrogen stands highest put first and that hydrogen put first in it.
//!
//! `cargo run --release -p holon-draw-ladder --example export_water`
use holon_draw_ladder::scenes::micro::md::{WaterMd, ACCEL, MASS};

fn main() {
    let mut w = WaterMd::lattice(0x7761_7465_7231);
    let stages: [(f64, f64, u32); 3] = [(0.0005, 0.01, 6000), (0.001, 0.1, 5000), (0.0025, 0.5, 8000)];
    for (dt, tau, n) in stages {
        w.bath = Some((300.0, tau));
        for k in 0..n {
            w.step(dt);
            if k % 2000 == 0 {
                eprintln!("dt {dt} t {:7.3} ps  T {:6.1} K  Epot {:9.1} kJ/mol", w.time, w.temperature(), w.epot);
            }
        }
    }
    // the molecule with the highest hydrogen first, that hydrogen the molecule's first
    let top = (0..w.n).flat_map(|m| [(m, 1usize), (m, 2)]).max_by(|a, b| w.r[3 * a.0 + a.1][2].total_cmp(&w.r[3 * b.0 + b.1][2])).unwrap();
    if top.1 == 2 {
        w.r.swap(3 * top.0 + 1, 3 * top.0 + 2);
        w.v.swap(3 * top.0 + 1, 3 * top.0 + 2);
    }
    for k in 0..3 {
        w.r.swap(k, 3 * top.0 + k);
        w.v.swap(k, 3 * top.0 + k);
    }
    let _ = (ACCEL, MASS);
    let header = format!("TIP3P slab, {} molecules, box {:.4} A across, rigid (SHAKE), 2.5 fs, shifted force at 6 A, 300 K bath tau 0.5 ps; 6 ps of quench and 25 ps of equilibration from a seeded lattice (examples/export_water.rs); T {:.1} K", w.n, w.side, w.temperature());
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/data/water_slab.txt");
    std::fs::write(path, w.to_text(&header)).unwrap();
    eprintln!("wrote {path}: T {:.1} K", w.temperature());
}

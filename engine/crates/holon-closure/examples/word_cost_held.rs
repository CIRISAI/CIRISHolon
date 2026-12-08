//! WORD-COST-1 to -3: held_reads.rs's values for the stakes' schedules, reported beside the WC kernel's (the
//! instrument; WORD-COST-1 section 7, COMPARE's u for U1). One group per corner of `Lattice::Small { l: 2 }`, and per
//! AXIS32 mode of `Lattice::Full32`; 4,000 held beats with `Pump::Linear(0.01)`; the group's rent (`rent_g`, one mode
//! a group) and `rho_g` at beat 4,000. Prints JSON: corner c (bit j set when k_j = pi) and, for AXIS32, axis a, m.
use holon_closure::held_reads::{Comb, Held, Lattice, Place, Pump, Reads};

fn run(lat: Lattice, reads: Reads, modes: &[usize]) -> Vec<(f64, f64)> {
    let mut bits = vec![0u32; lat.n_modes()];
    for (g, &m) in modes.iter().enumerate() {
        bits[m] |= 1 << g;
    }
    let mut h = Held::with_groups(lat, 0.02, 0.02, reads, bits, modes.len(), None);
    for _ in 0..4000 {
        h.beat(Pump::Linear(0.01));
    }
    (0..modes.len()).map(|g| (h.rent_g[g], h.rho_g(g))).collect()
}

fn main() {
    let small = Lattice::Small { l: 2, half: false };
    // Held's index for corner c: mode_m(idx) = [idx/4, (idx/2)%2, idx%2], so axis 0 is bit 2 of idx
    let corner_idx: Vec<usize> = (0..8usize).map(|c| (c & 1) * 4 + ((c >> 1) & 1) * 2 + ((c >> 2) & 1)).collect();
    let mut out = String::from("{");
    let scheds: [(&str, Reads); 4] = [
        ("p0", Reads::One(Place(0.0))),
        ("p5", Reads::One(Place(5.0))),
        ("p10", Reads::One(Place(10.0))),
        ("s", Reads::Many(Comb { m: 3, phase: 0.0 })),
    ];
    for (k, (name, reads)) in scheds.iter().enumerate() {
        let r = run(small, *reads, &corner_idx);
        let rows: Vec<String> = r.iter().map(|(rent, rho)| format!("[{:e},{:e}]", rent, rho)).collect();
        out += &format!("{}\"corners_{}\":[{}]", if k > 0 { "," } else { "" }, name, rows.join(","));
    }
    // AXIS32: k = (2 pi m / 32) e_a, m = 1..4; Full32 index m0*1024 + m1*32 + m2
    let axis_idx: Vec<usize> = (0..12usize).map(|i| { let (a, m) = (i / 4, i % 4 + 1); [1024, 32, 1][a] * m }).collect();
    for (name, reads) in [("p0", Reads::One(Place(0.0))), ("s", Reads::Many(Comb { m: 3, phase: 0.0 }))] {
        let r = run(Lattice::Full32, reads, &axis_idx);
        let rows: Vec<String> = r.iter().map(|(rent, rho)| format!("[{:e},{:e}]", rent, rho)).collect();
        out += &format!(",\"axis32_{}\":[{}]", name, rows.join(","));
    }
    out += "}";
    println!("{}", out);
}

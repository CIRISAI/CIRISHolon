//! WORD-COST-4 (`conformance/unify/WORD_COST4_STAKE.md`): held_reads.rs's values for the stake's run P, beside the WC
//! kernel's (the instrument). The eight parts of the zone are the groups: part `c` holds the modes with, on each axis
//! `j`, `l/4 <= m_j < 3l/4` exactly when bit `j` of `c` is set. Every mode carries the shared read `{0, 5, 10}`
//! (`Comb { m: 3, phase: 0 }`); 4,000 held beats with `Pump::Linear(a)`; each part's mean rent (`rent_g`) and `rho_g`.
//! usage: word_cost4_held <delta> <h> <a> [l ...]     (default l = 16 32 64). Prints JSON.
use holon_closure::held_reads::{Comb, Held, Lattice, Pump, Reads};

fn part_of(idx: usize, l: usize) -> usize {
    // Held's mode index: m = [idx / l^2, (idx / l) % l, idx % l]
    let m = [idx / (l * l), (idx / l) % l, idx % l];
    (0..3).map(|j| ((m[j] >= l / 4 && m[j] < 3 * l / 4) as usize) << j).sum()
}

fn run(l: usize, delta: f64, h: f64, a: f64) -> Vec<(f64, f64)> {
    let lat = Lattice::Small { l, half: true };
    let bits: Vec<u32> = (0..lat.n_modes()).map(|i| 1u32 << part_of(i, l)).collect();
    let mut held = Held::with_groups(lat, delta, h, Reads::Many(Comb { m: 3, phase: 0.0 }), bits, 8, None);
    for _ in 0..4000 {
        held.beat(Pump::Linear(a));
    }
    (0..8).map(|g| (held.rent_g[g], held.rho_g(g))).collect()
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let p = |i: usize| -> f64 { args[i].parse().expect("a number") };
    let (delta, h, a) = (p(1), p(2), p(3));
    let ls: Vec<usize> = if args.len() > 4 { args[4..].iter().map(|s| s.parse().expect("l")).collect() } else { vec![16, 32, 64] };
    let mut out = format!("{{\"delta\":{:e},\"h\":{:e},\"a\":{:e}", delta, h, a);
    for l in ls {
        let r = run(l, delta, h, a);
        let rows: Vec<String> = r.iter().map(|(rent, rho)| format!("[{:e},{:e}]", rent, rho)).collect();
        out += &format!(",\"l{}\":[{}]", l, rows.join(","));
    }
    out += "}";
    println!("{}", out);
}

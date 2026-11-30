//! Convergence ladder at stiff off-lattice points (not an instrument test and not a stake: the
//! exploration whose numbers the draft records). Raw readings on doubling grids of the chosen rule.
use holon_baryo::*;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let rule: &str = &args[1];
    let base: usize = args[2].parse().unwrap();
    let rungs: usize = args[3].parse().unwrap();
    let ks = [10.0, 20.0, 100.0, 300.0, 1000.0, 3000.0];
    let kappas = [0.0, 0.7, 1e7];
    let points = [(0.4, 0.1), (0.13, 0.0), (0.7, 0.3)];
    for &(p, deps) in points.iter() {
        for &kappa in kappas.iter() {
            for &k in ks.iter() {
                let mut m = density(k, p, kappa);
                m.deps = deps;
                let mut t: Vec<f64> = Vec::new();
                for j in 0..rungs {
                    let n = base << j;
                    let g = if rule == "gauss" { make_grid_gauss(n) } else { make_grid(n) };
                    t.push(trace_of(&integrate(&m, &g, false).x));
                }
                let mut line = format!("p={} deps={} kappa={:e} K={:5}: Tr={:.12e} rel.diff", p, deps, kappa, k, t[rungs - 1]);
                for j in 0..rungs - 1 {
                    line += &format!(" {:.1e}", (t[j + 1] - t[j]).abs() / t[rungs - 1].abs());
                }
                println!("{}", line);
            }
        }
    }
}

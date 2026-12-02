//! CELL-WIDTH-1 (campaign 63): FRAME-JOIN-1's fixed point at each cell width. Stake `conformance/omega/CELL_WIDTH1_STAKE.md`.
//! A cell is `a` Planck lengths and a frame `a` Planck times. With `n' = a n` (Planck times per Hubble time):
//! `n' = a (d/eta) |A_phys(c y^2 sqrt(n'/h))|`, `T* = M_Pl/sqrt(h n')`, `r = J/(n' N_meas)`.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::*;

const ETA_OBS: f64 = 6.1e-10;
const V: f64 = 174.0;
const SIN2B: f64 = 0.9996;
const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const G: f64 = 228.75;
const D: f64 = 8.92e-3;
const C: f64 = 4.83e-3;
const BOUND_GEV: f64 = 4.8e15;

fn main() {
    let p = 0.5;
    let h = 1.66 * G.sqrt();
    let n_meas = Universe::new(67.4, 0.685).unwrap().n_final();
    let k1 = washout_k(2.24, G, SIN2B, 2.0, V).unwrap();
    let s = source(k1);
    let l = TauLadder::new(&s, &LADDER);
    let lnk: Vec<f64> = geomspace(1e-8, 2.0, 150).iter().map(|x| x.ln()).collect();
    let a_grid: Vec<f64> = lnk.iter().map(|&t| l.a_phys(p, t.exp(), Order::ER, Order::RE)).collect();
    let a_at = |kap: f64| -> f64 {
        let t = kap.ln();
        let (lo, hi) = (lnk[0], lnk[lnk.len() - 1]);
        if t < lo {
            a_grid[0] * kap / lo.exp()
        } else if t > hi {
            a_grid[a_grid.len() - 1] * hi.exp() / kap
        } else {
            interp_cubic(&lnk, &a_grid, t)
        }
    };
    println!("K = {:.4}, h = {:.4}, N_meas = {:.6e}, J = {:.6e}", k1, h, n_meas, joining_constant(G, V).unwrap());
    println!("a | tan beta | y | n' (Planck times per Hubble time) | n* = n'/a (frames) | kappa | T* GeV | T*/4.8e15 | r | m_light meV | residual | read");
    let mut plants_ok = true;
    for &(tb, y) in &[(50.0, 0.535), (45.0, 0.421), (55.0, 0.732)] {
        for &a in &[1.0, 2.0, 3.25, 3.53, 3.71] {
            let rhs = |np: f64| a * D / ETA_OBS * a_at(kappa_of_n(C, y, h, np)).abs();
            let roots = fixed_points(&rhs, 1.0, 1.0e10, 1400);
            let Some(&np) = roots.last() else {
                println!("{} | {} | {} | NO-ROOT", a, tb, y);
                continue;
            };
            let kappa = kappa_of_n(C, y, h, np);
            let direct = a * D / ETA_OBS * l.a_phys(p, kappa, Order::ER, Order::RE).abs();
            let resid = (direct / np - 1.0).abs();
            let t = epoch_temperature_gev(np, G).unwrap();
            let r = final_horizon_from_epoch(np, G, V).unwrap() / n_meas;
            println!("{} | {} | {} | {:.5e} | {:.5e} | {:.5e} | {:.4e} | {:.3} | {:.4} | {:.3} | {:.1e} | {}",
                a, tb, y, np, np / a, kappa, t, t / BOUND_GEV, r, 2.24 / r.sqrt(), resid, if resid > 0.01 { "NOT READ" } else { "read" });
            if tb == 50.0 && a == 1.0 {
                let ok = (np / 1.686e4 - 1.0).abs() < 1e-3 && (r / 1.929 - 1.0).abs() < 1e-3;
                println!("  P-1: {}", if ok { "pass" } else { "FAIL" });
                plants_ok &= ok;
            }
            if tb == 50.0 && a == 2.0 {
                let ok = (np / 5.695e4 - 1.0).abs() < 2e-3 && (r / 0.571 - 1.0).abs() < 2e-3;
                println!("  P-2: {}", if ok { "pass" } else { "FAIL" });
                plants_ok &= ok;
            }
        }
    }
    println!("plants: {}", if plants_ok { "both pass" } else { "FAILED: no row is read" });
}

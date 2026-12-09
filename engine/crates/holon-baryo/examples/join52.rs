//! The closed loop of FRAME-CHECKS-1 section D at the masses engine's y_U for tan beta 50 to 53 (campaign 136 (c)).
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

struct Out {
    n: f64,
    kappa: f64,
    resid: f64,
}

/// The largest fixed point `n = (d/eta)|A_phys(kappa(n))|` at washout `k` and reader `y`.
fn solve(k: f64, y: f64) -> Option<Out> {
    let h = 1.66 * G.sqrt();
    let s = source(k);
    let l = TauLadder::new(&s, &LADDER);
    let lnk: Vec<f64> = geomspace(1e-8, 2.0, 150).iter().map(|x| x.ln()).collect();
    let a: Vec<f64> = lnk.iter().map(|&t| l.a_phys(0.5, t.exp(), Order::ER, Order::RE)).collect();
    let a_at = |kap: f64| -> f64 {
        let t = kap.ln();
        let (lo, hi) = (lnk[0], lnk[lnk.len() - 1]);
        if t < lo {
            a[0] * kap / lo.exp()
        } else if t > hi {
            a[a.len() - 1] * hi.exp() / kap
        } else {
            interp_cubic(&lnk, &a, t)
        }
    };
    let rhs = |n: f64| D / ETA_OBS * a_at(kappa_of_n(C, y, h, n)).abs();
    let n = *fixed_points(&rhs, 1.0, 1.0e9, 1200).last()?;
    let kappa = kappa_of_n(C, y, h, n);
    let direct = D / ETA_OBS * l.a_phys(0.5, kappa, Order::ER, Order::RE).abs();
    Some(Out { n, kappa, resid: (direct / n - 1.0).abs() })
}

fn main() {
    let n_meas = Universe::new(67.4, 0.685).unwrap().n_final();
    let ratio = |n: f64| final_horizon_from_epoch(n, G, V).unwrap() / n_meas;
    for (label, y) in [("tan beta 50.0", 0.600649), ("tan beta 51.0", 0.634614), ("tan beta 51.5", 0.652816), ("tan beta 52.0", 0.671921), ("tan beta 52.5", 0.692006), ("tan beta 53.0", 0.713158)] {
        let mut m = 2.24;
        let mut r_prev = f64::NAN;
        let mut line = String::from("not converged in 40 passes");
        for pass in 1..=40 {
            let k = washout_k(m, G, SIN2B, 2.0, V).unwrap();
            let Some(o) = solve(k, y) else {
                line = format!("NO-ROOT at pass {} (K = {:.4})", pass, k);
                break;
            };
            let r = ratio(o.n);
            let m_next = lightest_mass_mev(r * n_meas).unwrap();
            if (r / r_prev - 1.0).abs() < 1e-4 {
                line = format!("pass {}: K = {:.4}  n* = {:.5e}  T* = {:.4e} GeV  r = {:.4}  lightest {:.4} meV  sum {:.3} meV  residual {:.1e}  {}",
                    pass, k, o.n, epoch_temperature_gev(o.n, G).unwrap(), r, m_next, neutrino_sum_mev(m_next, 7.49e-5, 2.513e-3, Ordering::Normal).unwrap(), o.resid, if (0.5..=2.0).contains(&r) { "inside" } else { "outside" });
                break;
            }
            r_prev = r;
            m = m_next;
        }
        println!("{:28} y = {:<6} {}", label, y, line);
    }
}

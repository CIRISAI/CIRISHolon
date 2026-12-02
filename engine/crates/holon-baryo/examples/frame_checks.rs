//! FRAME-CHECKS-1 (campaigns 61, 76, 59). Stake `conformance/omega/FRAME_CHECKS1_STAKE.md`.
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
    let k0 = washout_k(2.24, G, SIN2B, 2.0, V).unwrap();
    let ratio = |n: f64| final_horizon_from_epoch(n, G, V).unwrap() / n_meas;

    println!("=== PLANT");
    let p = solve(k0, 0.535).unwrap();
    let ok = (p.n / 1.686e4 - 1.0).abs() < 1e-3 && (ratio(p.n) / 1.929 - 1.0).abs() < 1e-3;
    println!("P: n* = {:.5e}, r = {:.5}, residual {:.1e}: {}", p.n, ratio(p.n), p.resid, if ok { "pass" } else { "FAIL" });
    if !ok {
        println!("plant failed: nothing below is read");
        return;
    }

    println!("\n=== A (campaign 61): the loop closed on the lightest mass");
    let mut m = 2.24;
    let mut r_prev = f64::NAN;
    let mut done = false;
    for pass in 1..=30 {
        let k = washout_k(m, G, SIN2B, 2.0, V).unwrap();
        let Some(o) = solve(k, 0.535) else {
            println!("pass {}: NO-ROOT at K = {:.4}", pass, k);
            break;
        };
        let r = ratio(o.n);
        let m_next = lightest_mass_mev(r * n_meas).unwrap();
        println!("pass {:2}: m_in = {:.5} meV  K = {:.5}  n* = {:.5e}  T* = {:.4e} GeV  r = {:.6}  m_out = {:.5} meV  residual {:.1e}",
            pass, m, k, o.n, epoch_temperature_gev(o.n, G).unwrap(), r, m_next, o.resid);
        if (r / r_prev - 1.0).abs() < 1e-4 {
            let s = neutrino_sum_mev(m_next, 7.49e-5, 2.513e-3, Ordering::Normal).unwrap();
            println!("A1: converged at pass {}: r = {:.5}, lightest {:.4} meV, normal-ordering sum {:.3} meV; inside [0.5, 2]: {}", pass, r, m_next, s, (0.5..=2.0).contains(&r));
            done = true;
            break;
        }
        r_prev = r;
        m = m_next;
    }
    if !done {
        println!("A1: not converged in 30 passes");
    }

    println!("\n=== B (campaign 76): every pair of orders, K = {:.4}, kappa = 0.0358", k0);
    let s = source(k0);
    let l = TauLadder::new(&s, &LADDER);
    let x = l.a_phys(0.5, 0.0358, Order::ER, Order::RE);
    for (name, a, b) in [("ER,RE", Order::ER, Order::RE), ("ER,Sym", Order::ER, Order::Sym), ("Sym,RE", Order::Sym, Order::RE), ("Sym,Sym", Order::Sym, Order::Sym), ("RE,ER", Order::RE, Order::ER)] {
        let v = l.a_phys(0.5, 0.0358, a, b);
        println!("{:8} A_phys = {:+.6e}   over (ER,RE) = {:+.6}", name, v, v / x);
    }

    println!("\n=== C (campaign 59): readers at the spectrum's tan beta, and the engine's own Yukawa");
    for (label, y) in [("tan beta 48.9, engine y_U", 0.5673), ("tan beta 48.9, typed table", 0.508), ("tan beta 45, engine", 0.467), ("tan beta 50, engine", 0.601), ("tan beta 55, engine", 0.811)] {
        match solve(k0, y) {
            Some(o) => {
                let r = ratio(o.n);
                println!("{:28} y = {:<6} n* = {:.5e}  kappa = {:.4e}  T* = {:.4e} GeV  r = {:.4}  lightest {:.3} meV  residual {:.1e}  {}",
                    label, y, o.n, o.kappa, epoch_temperature_gev(o.n, G).unwrap(), r, 2.24 / r.sqrt(), o.resid, if (0.5..=2.0).contains(&r) { "inside" } else { "outside" });
            }
            None => println!("{:28} y = {} NO-ROOT", label, y),
        }
    }

    println!("\n=== D (added after the first run): the closed loop of A at the engine's own readers");
    for (label, y) in [("tan beta 48.9, engine y_U", 0.5673), ("tan beta 50, engine", 0.601), ("tan beta 55, engine", 0.811), ("tan beta 45, engine", 0.467)] {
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

    println!("\n=== campaign 60: the ordered sums from the engine function");
    println!("S_NO = {:.3} meV, S_IO = {:.3} meV (lightest 2.24 meV; 7.49e-5, 2.513e-3, 2.484e-3)",
        neutrino_sum_mev(2.24, 7.49e-5, 2.513e-3, Ordering::Normal).unwrap(), neutrino_sum_mev(2.24, 7.49e-5, 2.484e-3, Ordering::Inverted).unwrap());
}

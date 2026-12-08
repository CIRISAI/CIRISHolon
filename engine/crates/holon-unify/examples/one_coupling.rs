//! Campaign 136 (b): the engine's two-loop run started from a meeting scale M_U and fixed by alpha_em(M_Z) alone.
//! For each M_U: find alpha_U (and y_U by m_tau) so that 1/alpha_em(M_Z) = (5/3)/alpha_1 + 1/alpha_2 = 127.951; print
//! sin^2 theta_W = alpha_em/alpha_2 and alpha_s at M_Z. The engine's own M_U (from two measured couplings) is the check.
use holon_unify::masses::*;
const M_Z_GEV: f64 = 91.1876;
fn at(p: &Point, m_u: f64, inv_u: f64) -> Option<(f64, f64, f64, f64)> {
    let g = Gut { m_u, inv_u };
    let y = solve_yu(p, &g).ok()?;
    let s = flow(p, &g, [y; 3], M_Z_GEV).ok()?;
    let inv_em = 5.0 / 3.0 * s[0] + s[1];
    Some((inv_em, s[1] / inv_em, 1.0 / s[2], y))
}
fn main() {
    let p = Point::new(1000.0, 50.0);
    let g0 = gut(&p).unwrap();
    println!("engine's own unification (two measured couplings): M_U {:.4e} 1/alpha_U {:.4}", g0.m_u, g0.inv_u);
    if let Some((e, s2, a, y)) = at(&p, g0.m_u, g0.inv_u) { println!("  check: 1/alpha_em {:.4} sin2 {:.5} alpha_s {:.5} y_U {:.4}", e, s2, a, y); }
    for &mu in &[g0.m_u, 1.353e16, 1.08e16, 1.86e16] {
        let (mut lo, mut hi) = (20.0f64, 30.0f64);
        let f = |iu: f64| at(&p, mu, iu).map(|r| r.0 - 127.951);
        let (flo, fhi) = (f(lo), f(hi));
        if flo.is_none() || fhi.is_none() { println!("M_U {:.4e}: no bracket", mu); continue; }
        let (mut a_lo, _) = (flo.unwrap(), fhi.unwrap());
        for _ in 0..60 { let mid = 0.5 * (lo + hi); let fm = f(mid).unwrap(); if (fm > 0.0) == (a_lo > 0.0) { lo = mid; a_lo = fm; } else { hi = mid; } }
        let iu = 0.5 * (lo + hi);
        let (e, s2, a, y) = at(&p, mu, iu).unwrap();
        println!("M_U {:.4e}: 1/alpha_U {:.4} 1/alpha_em {:.4} sin2 theta_W {:.5} (measured 0.23122) alpha_s {:.5} (measured 0.1180) y_U {:.4}", mu, iu, e, s2, a, y);
    }
}

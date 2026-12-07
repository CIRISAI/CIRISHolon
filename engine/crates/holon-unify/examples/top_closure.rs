//! Campaign 136, the top at the join's closure: over the partner scale m_S and the down-type threshold Delta_b, the tan beta at
//! which the top pole mass is the measured 172.57 GeV, and the unified coupling y_U there. The join's closed loop closes on the
//! measured horizon at y = 0.6687 (TABLE-ROWS-2, interpolated); a point where y_U(top) = 0.6687 closes all three.
use holon_unify::masses::*;
fn main() {
    println!("m_S delta tan_beta(top=172.57) y_U m_b(m_b) alpha_s");
    for &ms in &[500.0, 1000.0, 2000.0, 3000.0, 5000.0] {
        for &dl in &[0.0, 0.1, 0.2, 0.3] {
            let f = |tb: f64| -> Option<f64> { predict(&Point { m_s: ms, tan_beta: tb, delta: dl, yukawa_in_gauge: true }).ok().map(|p| p.m_t_pole - 172.57) };
            let (mut lo, mut hi) = (40.0f64, 57.0f64);
            let (flo, fhi) = (f(lo), f(hi));
            if flo.is_none() || fhi.is_none() || flo.unwrap().signum() == fhi.unwrap().signum() { println!("{ms} {dl} no bracket"); continue; }
            for _ in 0..50 { let mid = 0.5 * (lo + hi); match f(mid) { Some(v) if v.signum() == flo.unwrap().signum() => lo = mid, Some(_) => hi = mid, None => { hi = mid } } }
            let tb = 0.5 * (lo + hi);
            let p = predict(&Point { m_s: ms, tan_beta: tb, delta: dl, yukawa_in_gauge: true }).unwrap();
            println!("{ms} {dl} {:.3} {:.5} {:.3} {:.5}", tb, p.y_u, p.m_b_mb, p.alpha_s);
        }
    }
}

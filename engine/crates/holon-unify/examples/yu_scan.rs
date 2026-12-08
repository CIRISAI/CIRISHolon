//! The unified Yukawa y_U and the top pole mass against tan beta at m_S = 1 TeV (MASSES1's engine), for the join's closure.
use holon_unify::masses::*;
fn main() {
    println!("tan_beta y_U m_t_pole M_U alpha_s");
    for i in 0..=20 {
        let tb = 48.0 + 0.5 * i as f64;
        match predict(&Point::new(1000.0, tb)) {
            Ok(p) => println!("{:.1} {:.6} {:.3} {:.4e} {:.5}", tb, p.y_u, p.m_t_pole, p.m_u, p.alpha_s),
            Err(e) => println!("{:.1} error {:?}", tb, e),
        }
    }
}

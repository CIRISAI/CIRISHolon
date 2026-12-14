//! Cost of one evaluation of HAND-5's integrand against HAND-1's, on the referee.
use holon_unify::hand5::*;
use holon_unify::lorentz3::{beat_list, pol_integrand_l, FieldL, PolPlant};
fn main() {
    let c = Carrier::new(1.0, Plant5::default(), false, false);
    let l = beat_list();
    let n = 2000;
    let mut s = 0.0;
    let t = std::time::Instant::now();
    for i in 0..n {
        let x = i as f64 * 0.001;
        s += pol_integrand_w(&c, FieldL::A(1), [0.0125, 0.0, 0.0], [0.3 + x, -1.1 + x, 0.7 - x], None)[0];
    }
    let tw = t.elapsed().as_secs_f64() / n as f64;
    let t = std::time::Instant::now();
    for i in 0..n {
        let x = i as f64 * 0.001;
        s += pol_integrand_f(&c, FieldL::A(1), [0.0125, 0.0, 0.0], [0.3 + x, -1.1 + x, 0.7 - x])[0];
    }
    let tf = t.elapsed().as_secs_f64() / n as f64;
    println!("factored {:.1} us", tf * 1e6);
    let t = std::time::Instant::now();
    for i in 0..n {
        let x = i as f64 * 0.001;
        s += pol_integrand_l(&l, FieldL::A(1), [0.0125, 0.0, 0.0], [0.3 + x, -1.1 + x, 0.7 - x], &PolPlant::default())[0];
    }
    let tl = t.elapsed().as_secs_f64() / n as f64;
    println!("four-band {:.1} us, HAND-1 {:.1} us, ratio {:.1} ({s:.3})", tw * 1e6, tl * 1e6, tw / tl);
}

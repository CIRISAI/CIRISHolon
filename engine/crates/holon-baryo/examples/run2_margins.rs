//! A post-run READING, not a stake: prints, for the rows of A1 and the predictions, T5's number,
//! ours, the relative difference and the tolerance, so Run 2's margins are on the record
//! (the staked tests print only a count). Written after run 2; changes no bar.
#[path = "../tests/data/t5_record.rs"]
mod t5;
use holon_baryo::*;

fn rel(a: f64, b: f64) -> f64 {
    ((a - b) / b).abs()
}

fn main() {
    let grids: Grids = make_grids_gauss(1000);
    println!("A1 (K p deps | slope T5, ours, rel, tol | S1 T5, ours, rel, tol 5e-7 | own S1 estimate rel)");
    for r in t5::A1.iter() {
        let mut m: Model = density(r.k, r.p, 0.0);
        m.deps = r.deps;
        let sl: Converged = trace_slope(&m, &grids);
        let s1: Converged = first_order_slope(&m, &grids);
        println!(
            "{} {} {} | {:.10e} {:.10e} {:.2e} | {:.10e} {:.10e} {:.2e} | {:.1e}",
            r.k, r.p, r.deps, r.slope, sl.value, rel(sl.value, r.slope), r.s1, s1.value, rel(s1.value, r.s1), s1.estimate / s1.value.abs()
        );
    }
    println!("PRED (p K | S1 rel (5e-7) | kappa0 rel (6e-7) | half rel | k90 rel | own S1 est)");
    let mut ours_half: Vec<f64> = Vec::new();
    let (mut w_s1, mut w_k): (f64, f64) = (0.0, 0.0);
    for r in t5::PRED.iter() {
        let pr: Prediction = predict(r.p, r.k, &grids);
        let a: f64 = rel(pr.s1.value, r.s1);
        let b: f64 = rel(pr.kappa0, r.kappa0);
        let c: f64 = rel(pr.kappa_half_pred, r.kappa_half_pred);
        let d: f64 = rel(pr.kappa90_pred, r.kappa90_pred);
        w_s1 = w_s1.max(a);
        w_k = w_k.max(b).max(c).max(d);
        println!("{} {} | {:.2e} | {:.2e} | {:.2e} | {:.2e} | {:.1e}", r.p, r.k, a, b, c, d, pr.s1.estimate / pr.s1.value.abs());
        ours_half.push(pr.kappa_half_pred);
    }
    println!("worst S1 rel {:.2e} (tol 5e-7); worst kappa0/half/90 rel {:.2e} (tol 6e-7)", w_s1, w_k);
    for (j, sp) in t5::SLOPE_PRED.iter().enumerate() {
        let x: Vec<f64> = (0..5).map(|i| t5::PRED[5 * j + i].k.ln()).collect();
        let y: Vec<f64> = (0..5).map(|i| ours_half[5 * j + i].ln()).collect();
        let f: f64 = fit_slope(&x, &y);
        println!("predicted slope p={}: T5 {:.10} ours {:.10} abs diff {:.2e} (tol 4e-7)", sp.0, sp.1, f, (f - sp.1).abs());
    }
}

//! BARYO-REPRO-0 AMENDMENT 1: the first-order slope `S1` off T5's lattice.
//!
//! `S1` is `d Tr N(Z1) / d kappa` at `kappa = 0`, written as the quadrature
//! `integral s(z) (1 - exp(-integral_z^{Z1} W)) dz` along the `kappa = 0` trajectory. This test
//! compares the instrument's `S1` with an INDEPENDENT evaluation of the same derivative: a
//! Richardson-extrapolated central finite difference of the full nonlinear solution in
//! `kappa`, by the instrument's ordinary forward integration, at two difference steps.
//!
//! BARS, typed before the first run of this file (nothing below was tuned after a reading):
//!  - points: K in {1, 100, 300, 1000}, each at p and deps values that are NOT T5's
//!    (p = 0.37, 0.61, 0.23, 0.77; deps = 0.17, 0.45, -0.2, 0.05; T5's are p = 0.15 ... and
//!    deps = 0 or 0.3), on the staked base 1,000 Gauss grids;
//!  - difference steps h = 2e-3 and h/2 = 1e-3 in kappa; D(h) = (T(h) - T(-h)) / (2 h);
//!    R = (4 D(h/2) - D(h)) / 3; the difference's own extrapolation error estimate is
//!    |D(h/2) - D(h)| / 3;
//!  - agreement bar: |S1 - R| / |R| <= max(1e-6, 10 * extrapolation estimate / |R|). Both the
//!    1e-6 and the estimate-based figure are printed, and the bar in force is printed BEFORE
//!    the comparison is read;
//!  - the instrument's own estimate for S1 (|t4 - t2|, base 1,000) is <= 1e-9 |S1| (T-OURS),
//!    so that nothing is VOID.

use holon_baryo::*;

const N0: usize = 1000;
const T_OURS: f64 = 1e-9;
const H: f64 = 2e-3;

#[test]
fn s1_agrees_with_a_richardson_finite_difference_off_the_lattice() {
    let grids: Grids = make_grids_gauss(N0);
    let points: [(f64, f64, f64); 5] = [
        (1.0, 0.37, 0.17),
        (100.0, 0.61, 0.45),
        (300.0, 0.23, -0.2),
        (1000.0, 0.77, 0.05),
        (1000.0, 0.37, 0.45),
    ];
    let mut misses: Vec<String> = Vec::new();
    for (k, p, de) in points.iter() {
        let mut m: Model = density(*k, *p, 0.0);
        m.deps = *de;
        let s1: Converged = first_order_slope(&m, &grids);
        let tr = |kappa: f64| -> f64 {
            let mut mk: Model = m;
            mk.kappa = kappa;
            trace_final(&mk, &grids).value
        };
        let d = |h: f64| (tr(h) - tr(-h)) / (2.0 * h);
        let d1: f64 = d(H);
        let d2: f64 = d(0.5 * H);
        let r: f64 = (4.0 * d2 - d1) / 3.0;
        let est: f64 = (d2 - d1).abs() / 3.0;
        let bar: f64 = f64::max(1e-6, 10.0 * est / r.abs());
        println!("K {} p {} deps {}: bar in force {:e} (1e-6 vs 10 x FD estimate {:e})", k, p, de, bar, 10.0 * est / r.abs());
        let diff: f64 = ((s1.value - r) / r).abs();
        let own: f64 = s1.estimate / s1.value.abs();
        println!("   S1 {:.12e} (own estimate {:e} rel), FD {:.12e}, |S1 - FD|/|FD| {:e}", s1.value, own, r, diff);
        if !(diff <= bar) {
            misses.push(format!("K {} p {} deps {}: agreement {:e} > bar {:e}", k, p, de, diff, bar));
        }
        if !(own <= T_OURS) {
            misses.push(format!("K {} p {} deps {}: S1 estimate {:e} > T-OURS", k, p, de, own));
        }
    }
    assert!(misses.is_empty(), "{:#?}", misses);
}

//! EQ0: the EQUATIONS, checked without `lepto.py` and without any number of T5's.
//! See BARYO_REPRO0_PREREG (stake EQ0).
//!
//! (a) detailed balance between the washout and decay rates and the equilibrium abundance;
//! (b) the zero-washout, thermal-start limit, where the trace is fixed by conservation;
//! (c) one published value: the final efficiency factor of Buchmuller, Di Bari and Plumacher
//!     (hep-ph/0401240), Eqs. (62) and (63), at K = 10, 30, 100.

use holon_baryo::*;

/// (a) In the code's normalisation `N_eq = z^2 K2/2` (so `N_eq(0) = 1`), `D = K z K1/K2`,
/// `W = K z^3 K1/4`, so `W/D = z^2 K2/4 = N_eq/2` for every `K` and `z`.
///
/// Source: BDP Eq. (22), `W_ID = (1/2) D N_N^eq/N_l^eq`, with their Eq. (20),
/// `N_N^eq = (3/8) z^2 K2` and `N_l^eq = 3/4`, whose ratio is `z^2 K2/2`. The identity is
/// checked on the crate's own coefficient functions, which use independent Bessel code, to
/// 1e-13 relative at nine values of z.
#[test]
fn eq0a_detailed_balance_washout_over_decay_is_half_the_equilibrium_abundance() {
    let zs: [f64; 9] = [0.01, 0.1, 0.5, 1.0, 2.0, 5.0, 15.0, 40.0, 60.0];
    let mut worst: f64 = 0.0;
    for z in zs.iter() {
        let k: f64 = 37.0; // the ratio does not depend on K; one K shows it
        let w: f64 = k * w_unit(*z);
        let d: f64 = k * d_unit(*z);
        let lhs: f64 = w / d;
        let rhs: f64 = 0.5 * n_eq(*z);
        let r: f64 = ((lhs - rhs) / rhs).abs();
        if r > worst {
            worst = r;
        }
    }
    println!("EQ0(a): worst relative |W/D - N_eq/2| over 9 values of z = {:e}", worst);
    assert!(worst <= 1e-13, "{:e}", worst);
    // And the start: N_eq(z -> 0) = 1 (BDP: N_N^eq(0) = N_l^eq = 3/4).
    assert!((n_eq(1e-4) - 1.0).abs() < 1e-7, "{:e}", n_eq(1e-4));
}

/// (b) With the washout off and a thermal start, `d Tr/dz = eps1 D (N_N - N_eq) = -eps1 dN_N/dz`
/// (since `dN_N/dz = -D (N_N - N_eq)`), and the trace of E is eps1: so
/// `Tr N(Z1) = eps1 (N_N(Z0) - N_N(Z1))`, for every `kappa` and every phantom term. With
/// `N_N(Z0) = N_eq(1e-2) = 0.99997...` and `N_N(Z1)` below 1e-20, that is 1 to 3e-5 and
/// `N_eq(1e-2)` to 1e-10. This does not touch the reading of the model beyond the structure
/// of the source; it is the thermal-start, no-washout normalisation made exact.
#[test]
fn eq0b_zero_washout_thermal_start_gives_conservation_of_the_decayed_abundance() {
    let mut worst_cons: f64 = 0.0;
    let mut worst_one: f64 = 0.0;
    let mut count: u32 = 0;
    for kappa in [0.0f64, 0.1, 10.0, 1000.0].iter() {
        for k in [10.0f64, 100.0].iter() {
            for deps in [0.0f64, 0.3].iter() {
                let mut m: Model = density(*k, 0.4, *kappa);
                m.deps = *deps;
                m.plant = Plant::NoWashout;
                let grids: Grids = make_grids_gauss(1000);
                let run: Run = integrate(&m, &grids.g4, false);
                let tr: f64 = trace_of(&run.x);
                let expect: f64 = n_eq(Z0) - run.x[I_NN];
                let c: f64 = ((tr - expect) / expect).abs();
                let o: f64 = (tr - 1.0).abs();
                if c > worst_cons {
                    worst_cons = c;
                }
                if o > worst_one {
                    worst_one = o;
                }
                count += 1;
            }
        }
    }
    println!("EQ0(b): {} points; worst |Tr - (N_eq(Z0) - N_N(Z1))|/. = {:e}; worst |Tr - 1| = {:e}", count, worst_cons, worst_one);
    assert_eq!(count, 16);
    assert!(worst_cons <= 1e-10, "{:e}", worst_cons);
    assert!(worst_one <= 3e-5, "{:e}", worst_one);
}

/// BDP Eqs. (62) and (63), the comparing side of (c).
fn bdp_kappa_f(k: f64) -> f64 {
    let pi: f64 = std::f64::consts::PI;
    let zb: f64 = 1.0 + 0.5 * (1.0 + (pi * k * k / 1024.0) * (3125.0 * pi * k * k / 1024.0).ln().powi(5)).ln();
    2.0 / (zb * k) * (1.0 - (-0.5 * zb * k).exp())
}

/// (c) The unflavoured efficiency (`Tr` at `kappa = 0`, the equation with `eps1 = 1`, thermal
/// start) against BDP's Eq. (63) with Eq. (62), at K = 10, 30, 100. The bar is 30 percent
/// relative: the only accuracy BDP state for their fit is that its largest discrepancy with
/// their numerics is about 30 percent, around K ~ 1 ("Sect. 2.3.2, after Fig. 6"), and nothing
/// for K = 10 to 100. The bar is therefore the paper's own worst case and is NOT derived from
/// any reading of this instrument. What it can show: the equations as coded are not out by a
/// factor of order two in D, W or N_eq (the plant P-HALF moves the K = 10 trace by about
/// 100 percent). What it cannot show: agreement to a few percent, which would need a number
/// read off the paper's Fig. 6 or a table; that is owed. Staked before the run; read at run 2: REPRODUCED.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn eq0c_unflavoured_efficiency_against_the_published_fit() {
    let mut misses: Vec<String> = Vec::new();
    let mut count: u32 = 0;
    for k in [10.0f64, 30.0, 100.0].iter() {
        let m: Model = Model {
            system: System::Unflavoured,
            k: *k,
            theta: theta_of_p(0.5),
            kappa: 0.0,
            eps1: 1.0,
            deps: 0.0,
            plant: Plant::None,
            tangent: false,
        };
        let ours: Converged = trace_final(&m, &make_grids_gauss(1000));
        let theirs: f64 = bdp_kappa_f(*k);
        let ratio: f64 = ours.value / theirs;
        println!("EQ0(c): K = {}: ours {:.8e} (estimate {:e}); BDP Eq. (63) {:.8e}; ours/BDP = {:.4}", k, ours.value, ours.estimate, theirs, ratio);
        count += 1;
        if (ratio - 1.0).abs() > 0.30 {
            misses.push(format!("K = {}: ratio {}", k, ratio));
        }
        if ours.estimate / ours.value.abs() > 1e-9 {
            misses.push(format!("K = {}: VOID, estimate {:e}", k, ours.estimate / ours.value.abs()));
        }
    }
    assert_eq!(count, 3);
    assert!(misses.is_empty(), "{:?}", misses);
}

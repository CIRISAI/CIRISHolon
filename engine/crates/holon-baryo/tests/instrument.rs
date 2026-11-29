//! INSTRUMENT TESTS for `holon-baryo`: the integrator against problems whose answers are known
//! on paper, none of them a point of T5's record and none comparing with a T5 number.
//!
//! These are the draft's own gates (`conformance/baryo/BARYO_REPRO0_PREREG_DRAFT.md`, G0, G1,
//! G3 and the plants) seen from the integrator's side, plus the two things the draft asserts
//! of the method but does not test: that the error runs as `dt^2`, and that the three-grid
//! reading does not depend on where the grids start.
//!
//! Bars are stated here before the run, each with its reason; a miss is reported, not tuned.

use holon_baryo::*;

/// Integrate `dx/dz = G(z) x` of dimension `n` from `x0` over a grid by the same rule as
/// `integrate` (exponential midpoint in ln z), for problems that are not the T5 model.
fn run_linear<F: Fn(&Coef) -> Mat>(n: usize, x0: Vek, grid: &Grid, gen: F) -> Vek {
    let mut x: Vek = x0;
    for i in 0..grid.n {
        let co: &Coef = &grid.mids[i];
        let mut g: Mat = gen(co);
        let scale: f64 = grid.dt * co.z;
        for r in 0..n {
            for c in 0..n {
                g[r][c] *= scale;
            }
        }
        let e: Mat = expm(&g, n);
        x = mat_vec(&e, &x, n);
    }
    x
}

fn rel(a: f64, b: f64) -> f64 {
    ((a - b) / b).abs()
}

/// Orders from errors on `n, 2n, 4n, 8n`: `log2(e_k / e_{k+1})`.
fn orders(e: &[f64; 4]) -> [f64; 3] {
    [(e[0] / e[1]).log2(), (e[1] / e[2]).log2(), (e[2] / e[3]).log2()]
}

// -----------------------------------------------------------------------------------------
// (a) decay only: dN/dz = -W(z) N with W(z) = alpha (1 + 0.5 sin ln z) / z
//     z W = alpha (1 + 0.5 sin t), integral over t: alpha (t - 0.5 cos t).
//     Exact: N(Z1) = N0 exp(-alpha [ (t1 - t0) - 0.5 (cos t1 - cos t0) ]).
// -----------------------------------------------------------------------------------------

const ALPHA: f64 = 0.4;

fn decay_exact() -> f64 {
    let t0: f64 = Z0.ln();
    let t1: f64 = Z1.ln();
    (-ALPHA * ((t1 - t0) - 0.5 * (t1.cos() - t0.cos()))).exp()
}

fn decay_on(n: usize) -> f64 {
    let grid: Grid = make_grid(n);
    let mut x0: Vek = [0.0; DIM];
    x0[0] = 1.0;
    let x: Vek = run_linear(1, x0, &grid, |co: &Coef| {
        let mut g: Mat = mat_zero();
        g[0][0] = -ALPHA * (1.0 + 0.5 * co.z.ln().sin()) / co.z;
        g
    });
    x[0]
}

/// Bars (stated before the run). Order: three successive halvings of the step must each give
/// an order in [1.95, 2.05] (the exponential midpoint rule is second order, and the error is
/// smooth). Error: at 800 steps below 5e-6 relative (dt^2/24 times the integral of the
/// exponent's second derivative, about 5e-7, with ten times of margin). Three-grid reading
/// from 100, 200, 400 steps: below 1e-8 (the dt^6 term, about 1e-10).
#[test]
fn decay_only_matches_closed_form_with_second_order() {
    let exact: f64 = decay_exact();
    let ns: [usize; 4] = [100, 200, 400, 800];
    let mut e: [f64; 4] = [0.0; 4];
    let mut v: [f64; 4] = [0.0; 4];
    for i in 0..4 {
        v[i] = decay_on(ns[i]);
        e[i] = rel(v[i], exact);
    }
    let ord: [f64; 3] = orders(&e);
    println!("decay-only: exact {:e}", exact);
    println!("decay-only: relative errors at n = 100, 200, 400, 800: {:e} {:e} {:e} {:e}", e[0], e[1], e[2], e[3]);
    println!("decay-only: measured orders {:.4} {:.4} {:.4}", ord[0], ord[1], ord[2]);
    for o in ord.iter() {
        assert!(*o > 1.95 && *o < 2.05, "order {}", o);
    }
    assert!(e[3] < 5e-6, "error at 800 steps: {:e}", e[3]);
    let c: Converged = richardson3(v[0], v[1], v[2]);
    println!("decay-only: three-grid value error {:e}, its own estimate {:e}", rel(c.value, exact), c.estimate / exact);
    assert!(rel(c.value, exact) < 1e-8, "three-grid reading: {:e}", rel(c.value, exact));
}

// -----------------------------------------------------------------------------------------
// (b) source plus washout, constant coefficients: dN/dz = S - lam N, N(Z0) = 0.
//     Exact: N(Z1) = (S / lam) (1 - exp(-lam (Z1 - Z0))).
// -----------------------------------------------------------------------------------------

fn source_washout_on(n: usize, s: f64, lam: f64) -> f64 {
    let grid: Grid = make_grid(n);
    let mut x0: Vek = [0.0; DIM];
    x0[1] = 1.0;
    let x: Vek = run_linear(2, x0, &grid, |_co: &Coef| {
        let mut g: Mat = mat_zero();
        g[0][0] = -lam;
        g[0][1] = s;
        g
    });
    x[0]
}

fn source_washout_exact(s: f64, lam: f64) -> f64 {
    (s / lam) * (1.0 - (-lam * (Z1 - Z0)).exp())
}

/// Bars: weak washout (lam 0.05, S 0.3; the exponent runs to 3): order in [1.95, 2.05]
/// on 100..800 steps, three-grid reading below 1e-8. Strong washout (lam 40, S 2): the
/// answer is the fixed point S/lam, held exactly within a step, so 200 steps give 1e-9.
#[test]
fn source_plus_washout_matches_closed_form() {
    let (s, lam): (f64, f64) = (0.3, 0.05);
    let exact: f64 = source_washout_exact(s, lam);
    let ns: [usize; 4] = [100, 200, 400, 800];
    let mut e: [f64; 4] = [0.0; 4];
    let mut v: [f64; 4] = [0.0; 4];
    for i in 0..4 {
        v[i] = source_washout_on(ns[i], s, lam);
        e[i] = rel(v[i], exact);
    }
    let ord: [f64; 3] = orders(&e);
    println!("source+washout (weak): exact {:e}", exact);
    println!("source+washout (weak): relative errors {:e} {:e} {:e} {:e}", e[0], e[1], e[2], e[3]);
    println!("source+washout (weak): measured orders {:.4} {:.4} {:.4}", ord[0], ord[1], ord[2]);
    for o in ord.iter() {
        assert!(*o > 1.95 && *o < 2.05, "order {}", o);
    }
    let c: Converged = richardson3(v[0], v[1], v[2]);
    println!("source+washout (weak): three-grid error {:e}", rel(c.value, exact));
    assert!(rel(c.value, exact) < 1e-8, "three-grid reading: {:e}", rel(c.value, exact));

    let (s2, lam2): (f64, f64) = (2.0, 40.0);
    let strong: f64 = source_washout_on(200, s2, lam2);
    println!("source+washout (strong): relative error {:e}", rel(strong, source_washout_exact(s2, lam2)));
    assert!(rel(strong, source_washout_exact(s2, lam2)) < 1e-9);
}

// -----------------------------------------------------------------------------------------
// (c) what the equations themselves imply
// -----------------------------------------------------------------------------------------

/// A point that is not any of T5's: K = 20, p = 0.4, kappa = 0.7, phantom 0.1.
fn off_record_model() -> Model {
    let mut m: Model = density(20.0, 0.4, 0.7);
    m.deps = 0.1;
    m
}

/// Zero CP source (E = 0) gives exactly zero in every asymmetry entry, on every system.
#[test]
fn zero_cp_source_gives_exactly_zero_asymmetry() {
    let grid: Grid = make_grid(300);
    let systems: [System; 3] = [System::Density, System::Unflavoured, System::Flavoured];
    for sys in systems.iter() {
        let mut m: Model = off_record_model();
        m.system = *sys;
        m.eps1 = 0.0;
        m.deps = 0.0;
        let x: Vek = integrate(&m, &grid, false).x;
        assert!(x[I_A] == 0.0 && x[I_B] == 0.0 && x[I_S] == 0.0, "{:?}: {:?}", sys, x);
        assert!(x[I_NN] > 0.0, "the heavy neutrino still evolves");
    }
}

/// Flipping the sign of the CP source flips the sign of the result, EXACTLY: the generator
/// with the source negated is S G S with S flipping the asymmetry entries, and floating-point
/// rounding is sign-symmetric, so the two results are bitwise negatives.
#[test]
fn flipping_the_cp_source_flips_the_result_exactly() {
    let grid: Grid = make_grid(300);
    let systems: [System; 3] = [System::Density, System::Unflavoured, System::Flavoured];
    for sys in systems.iter() {
        let mut m: Model = off_record_model();
        m.system = *sys;
        let mut f: Model = m;
        f.eps1 = -m.eps1;
        f.deps = -m.deps;
        let x: Vek = integrate(&m, &grid, false).x;
        let y: Vek = integrate(&f, &grid, false).x;
        assert!(x[I_A] != 0.0);
        assert!(x[I_A] == -y[I_A] && x[I_B] == -y[I_B] && x[I_S] == -y[I_S], "{:?}: {:?} {:?}", sys, x, y);
        assert!(x[I_NN] == y[I_NN]);
    }
}

/// The asymmetry is linear in the source: doubling `eps1` and the phantom term doubles it
/// (to a few rounding errors; a doubling is exact in floating point, but the exponential's
/// squarings are not bitwise scale-invariant in every entry, so the bar is 1e-13).
#[test]
fn asymmetry_is_linear_in_the_source() {
    let grid: Grid = make_grid(300);
    let m: Model = off_record_model();
    let mut d: Model = m;
    d.eps1 = 2.0 * m.eps1;
    d.deps = 2.0 * m.deps;
    let t1: f64 = trace_of(&integrate(&m, &grid, false).x);
    let t2: f64 = trace_of(&integrate(&d, &grid, false).x);
    assert!(rel(t2, 2.0 * t1) < 1e-13, "{:e}", rel(t2, 2.0 * t1));
}

/// The heavy neutrino's abundance knows nothing of the asymmetry or of kappa, K aside: it is
/// bitwise the same across systems and kappa.
#[test]
fn heavy_neutrino_is_independent_of_the_asymmetry_sector() {
    let grid: Grid = make_grid(300);
    let m: Model = off_record_model();
    let mut other: Model = m;
    other.kappa = 123.0;
    other.system = System::Flavoured;
    other.eps1 = -3.0;
    let a: f64 = integrate(&m, &grid, false).x[I_NN];
    let b: f64 = integrate(&other, &grid, false).x[I_NN];
    assert!(rel(a, b) < 1e-14, "{:e}", rel(a, b));
}

// -----------------------------------------------------------------------------------------
// (d) step-size independence on the real generator, at a point that is not T5's
// -----------------------------------------------------------------------------------------

/// The raw trace must show second-order convergence on the real model, measured against the
/// three-grid reading from a 1,000-step base (error far below the grids compared). Orders in
/// [1.95, 2.05] for 100, 200, 400, 800 steps.
#[test]
fn real_generator_converges_at_second_order() {
    let m: Model = off_record_model();
    let reference: Converged = trace_final(&m, &make_grids(1000));
    println!("real model: reference {:e} (estimate {:e})", reference.value, reference.estimate);
    let ns: [usize; 4] = [100, 200, 400, 800];
    let mut e: [f64; 4] = [0.0; 4];
    for i in 0..4 {
        let t: f64 = trace_of(&integrate(&m, &make_grid(ns[i]), false).x);
        e[i] = rel(t, reference.value);
    }
    let ord: [f64; 3] = orders(&e);
    println!("real model: relative errors {:e} {:e} {:e} {:e}", e[0], e[1], e[2], e[3]);
    println!("real model: measured orders {:.4} {:.4} {:.4}", ord[0], ord[1], ord[2]);
    for o in ord.iter() {
        assert!(*o > 1.95 && *o < 2.05, "order {}", o);
    }
}

/// The three-grid readings from base 1,000 and base 2,000 agree within the draft's T-TRACE
/// (1e-8 relative), and the base-2,000 reading's own estimate is within T-OURS (1e-9): the
/// two bars the draft puts on the staked grid, here on a point that is not T5's, for the
/// trace and for the tangent slope.
#[test]
fn three_grid_readings_agree_across_bases() {
    let m: Model = off_record_model();
    let a: Converged = trace_final(&m, &make_grids(1000));
    let b: Converged = trace_final(&m, &make_grids(2000));
    println!("trace: base 1000 {:e}, base 2000 {:e}, difference {:e}, estimate at 2000 {:e}", a.value, b.value, rel(a.value, b.value), b.estimate / b.value.abs());
    assert!(rel(a.value, b.value) <= 1e-8);
    assert!(b.estimate / b.value.abs() <= 1e-9);
    let sa: Converged = trace_slope(&m, &make_grids(1000));
    let sb: Converged = trace_slope(&m, &make_grids(2000));
    println!("slope: base 1000 {:e}, base 2000 {:e}, difference {:e}, estimate at 2000 {:e}", sa.value, sb.value, rel(sa.value, sb.value), sb.estimate / sb.value.abs());
    assert!(rel(sa.value, sb.value) <= 1e-8);
    assert!(sb.estimate / sb.value.abs() <= 1e-9);
}

/// The tangent equations against a central difference in kappa on one grid, at a point that
/// is not T5's, with a stated bar of 1e-6 (the central difference's own error at h = 1e-3 is
/// about h^2/6 times the third derivative over the first, below 1e-6 at this kappa scale).
#[test]
fn tangent_matches_a_central_difference_off_the_record() {
    let grid: Grid = make_grid(400);
    let m: Model = off_record_model();
    let h: f64 = 1e-3;
    let mut up: Model = m;
    up.kappa = m.kappa + h;
    let mut dn: Model = m;
    dn.kappa = m.kappa - h;
    let q: f64 = (trace_of(&integrate(&up, &grid, false).x) - trace_of(&integrate(&dn, &grid, false).x)) / (2.0 * h);
    let mut mt: Model = m;
    mt.tangent = true;
    let t: f64 = trace_tangent_of(&integrate(&mt, &grid, false).x);
    println!("tangent {:e}, central difference {:e}, relative {:e}", t, q, rel(q, t));
    assert!(rel(q, t) < 1e-6);
}

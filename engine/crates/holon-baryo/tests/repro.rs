//! UNBUILT as of 2026-11-23: written under a no-build day; the first cargo test is the first
//! time this compiled. Nothing in this file has been run.
//!
//! The stakes of `conformance/baryo/BARYO_REPRO0_PREREG_DRAFT.md`, as tests. Every number of
//! the record is a constant in `data/t5_record.rs` (generated from the vendored JSON, cited
//! there to file and line) or is typed below with its file and line. No test reads a file of
//! the record at run time.
//!
//! Two groups:
//!   * quick tests of the parts and of the plants, on a coarse grid;
//!   * the staked reproduction, `#[ignore]`d because it wants an optimised build:
//!     `cargo test --release -p holon-baryo -- --ignored --nocapture`.
//!
//! A staked test does not stop at its first mismatch: it collects every one and prints them
//! all, with the branch the draft's §"Branches" assigns.

#[path = "data/t5_record.rs"]
mod t5;

use holon_baryo::*;

/// The coarse grid of the quick tests.
const N0_QUICK: usize = 200;
/// The stake's grid: 1,000, 2,000 and 4,000 steps in ln z of the three-stage Gauss-Legendre
/// rule (draft, §"Carrier" and §"The convergence ladder"; the first draft's exponential
/// midpoint at 2,000 steps was not convergent at stiff points).
const N0: usize = 1000;

// ---- tolerances, each with the draft's section that derives it -------------------------

/// A trace against the record's: the record's per-step tolerance 1e-10 times an assumed
/// 100 steps of accumulation (draft §"Tolerances", T-TRACE).
const TOL_TRACE_REL: f64 = 1e-8;
/// Our own Richardson estimate, relative, above which a number is VOID and goes to the
/// third integration (T-OURS).
const TOL_OURS_REL: f64 = 1e-9;
/// A value of f on the grid (T-F): 1.1e-8 * 8.5 / 1.146, rounded up.
const TOL_F_ABS: f64 = 1e-7;
/// A step of f (T-STEP): two values of f.
const TOL_STEP_ABS: f64 = 2e-7;
/// A crossover in ln kappa (T-KAPPA): twice the record's root tolerance of 1e-6, plus
/// TOL_F_ABS divided by the curve's own slope at the bracket (added per row).
const TOL_KAPPA_BASE: f64 = 2e-6;
/// The first-order slope S1 (T-S1).
const TOL_S1_REL: f64 = 5e-7;
/// kappa0 and the two predicted crossovers (T-PRED): 4e-8 + TOL_S1_REL, rounded up.
const TOL_PRED_REL: f64 = 6e-7;
/// A closed-form Bessel evaluation (T-BESSEL).
const TOL_BESSEL_REL: f64 = 1e-11;
/// A fitted slope in ln K from five crossovers (T-FIT): 0.523 * 3e-6, rounded up.
const TOL_FIT_ABS: f64 = 2e-6;
/// A predicted slope (T-FIT): 0.523 * TOL_PRED_REL, rounded up.
const TOL_FIT_PRED_ABS: f64 = 4e-7;
/// A ratio of two traces (T-RATIO).
const TOL_RATIO_REL: f64 = 2.2e-8;

/// The record's difference quotient at kappa = 0 departs from the derivative by about
/// (h^2/3)/kappa0^2 with h = 1e-4 (T-A1); kappa0 is the smallest of the record's two at
/// that K (`predict.log` lines 1-15), and 2e-7 is added for the record's own trace noise.
fn tol_a1_slope_rel(k: f64) -> f64 {
    let kappa0: f64 = if k == 10.0 {
        0.21094957920459684
    } else if k == 30.0 {
        0.11557134945396687
    } else if k == 100.0 {
        0.07541240851349884
    } else if k == 300.0 {
        0.055619257924728535
    } else {
        0.042129153333990234
    };
    (1e-8 / 3.0) / (kappa0 * kappa0) + 2e-7
}

// ---- a report that keeps every line ----------------------------------------------------

struct Report {
    title: String,
    checked: usize,
    failures: Vec<String>,
    voids: Vec<String>,
    notes: Vec<String>,
}

impl Report {
    fn new(title: &str) -> Report {
        Report { title: title.to_string(), checked: 0, failures: Vec::new(), voids: Vec::new(), notes: Vec::new() }
    }

    /// `ours` against `theirs` within `tol`, relative to `theirs` or absolute.
    fn check(&mut self, name: &str, ours: f64, theirs: f64, tol: f64, relative: bool) {
        self.checked += 1;
        let diff: f64 = if relative { ((ours - theirs) / theirs).abs() } else { (ours - theirs).abs() };
        let ok: bool = diff <= tol && diff.is_finite();
        if !ok {
            self.failures.push(format!(
                "{}: ours {:e} record {:e} {} difference {:e} > {:e}",
                name,
                ours,
                theirs,
                if relative { "relative" } else { "absolute" },
                diff,
                tol
            ));
        }
    }

    /// A yes/no fact that must hold.
    fn require(&mut self, name: &str, ok: bool) {
        self.checked += 1;
        if !ok {
            self.failures.push(format!("{}: does not hold", name));
        }
    }

    /// Our own error estimate against the bar; a miss is a VOID, not a mismatch.
    fn converged(&mut self, name: &str, c: &Converged, scale: f64) {
        let rel: f64 = c.estimate / scale.abs();
        if !(rel <= TOL_OURS_REL) {
            self.voids.push(format!("{}: our estimate {:e} relative to {:e} exceeds {:e}", name, rel, scale, TOL_OURS_REL));
        }
    }

    fn note(&mut self, line: String) {
        self.notes.push(line);
    }

    /// Print everything and fail if anything is wrong. `expected` is the number of
    /// comparisons the block makes when every crossing is found (draft, "What would make a
    /// stake vacuous"); a different count is itself a mismatch.
    fn finish(mut self, expected: usize) {
        if self.checked != expected {
            self.failures.push(format!("the block compared {} numbers; the draft says {}", self.checked, expected));
        }
        println!("==== {} ====", self.title);
        println!("checked {} numbers; {} mismatches; {} not converged", self.checked, self.failures.len(), self.voids.len());
        for n in self.notes.iter() {
            println!("  note: {}", n);
        }
        for v in self.voids.iter() {
            println!("  VOID: {}", v);
        }
        for f in self.failures.iter() {
            println!("  MISMATCH: {}", f);
        }
        let branch: &str = if self.failures.is_empty() && self.voids.is_empty() {
            "REPRODUCED"
        } else {
            "NOT REPRODUCED: each line above is a named exception for the third integration"
        };
        println!("  branch for this block: {}", branch);
        assert!(self.checked > 0, "{}: nothing was checked", self.title);
        assert!(self.failures.is_empty() && self.voids.is_empty(), "{}: see the lines above", self.title);
    }
}

fn model_of(c: &t5::CurveRow) -> Model {
    let mut m: Model = density(c.k, c.p, 0.0);
    m.deps = c.deps;
    m
}

fn rel(a: f64, b: f64) -> f64 {
    ((a - b) / b).abs()
}

// =========================================================================================
// QUICK TESTS: the parts
// =========================================================================================

#[test]
fn bessel_values_and_recurrence() {
    // K0(1), K1(1), K0(2), K1(2): standard table values (Abramowitz and Stegun, table 9.8).
    let k0_1: f64 = 0.421_024_438_240_708_33;
    let k1_1: f64 = 0.601_907_230_197_234_6;
    let k0_2: f64 = 0.113_893_872_749_533_44;
    let k1_2: f64 = 0.139_865_881_816_522_43;
    assert!(rel(bessel_k_scaled(0, 1.0), k0_1 * 1f64.exp()) < 1e-13);
    assert!(rel(bessel_k_scaled(1, 1.0), k1_1 * 1f64.exp()) < 1e-13);
    assert!(rel(bessel_k_scaled(0, 2.0), k0_2 * 2f64.exp()) < 1e-13);
    assert!(rel(bessel_k_scaled(1, 2.0), k1_2 * 2f64.exp()) < 1e-13);
    // K2 = K0 + (2/z) K1 across the whole range the model uses.
    let zs: [f64; 7] = [1e-2, 3e-2, 0.3, 1.0, 5.0, 20.0, 60.0];
    for z in zs.iter() {
        let lhs: f64 = bessel_k_scaled(2, *z);
        let rhs: f64 = bessel_k_scaled(0, *z) + (2.0 / *z) * bessel_k_scaled(1, *z);
        assert!(rel(lhs, rhs) < 1e-12, "recurrence at z = {}: {} against {}", z, lhs, rhs);
    }
}

#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn bessel_against_the_records_fifteen_edges() {
    // predictions.json's bdr_fully_flavoured_edge is 2 W(z_B(pK), K): a closed form whose
    // only numerical content is SciPy's K1 at fifteen values of z between about 3 and 9.
    let mut worst: f64 = 0.0;
    for r in t5::PRED.iter() {
        let ours: f64 = bdr_edge(r.p, r.k);
        let d: f64 = rel(ours, r.bdr_edge);
        if d > worst {
            worst = d;
        }
    }
    assert!(worst <= TOL_BESSEL_REL, "worst relative difference of an edge: {:e}", worst);
}

#[test]
fn expm_known_answers() {
    // A diagonal matrix.
    let mut a: Mat = mat_zero();
    a[0][0] = -2.0;
    a[1][1] = 0.5;
    let e: Mat = expm(&a, 2);
    assert!((e[0][0] - (-2f64).exp()).abs() < 1e-14);
    assert!((e[1][1] - 0.5f64.exp()).abs() < 1e-14);
    assert!(e[0][1] == 0.0 && e[1][0] == 0.0);
    // A nilpotent one: exp = I + N.
    let mut n: Mat = mat_zero();
    n[0][1] = 3.0;
    let en: Mat = expm(&n, 2);
    assert!((en[0][0] - 1.0).abs() < 1e-15 && (en[0][1] - 3.0).abs() < 1e-14 && (en[1][1] - 1.0).abs() < 1e-15);
    // A rotation.
    let th: f64 = 0.7;
    let mut r: Mat = mat_zero();
    r[0][1] = -th;
    r[1][0] = th;
    let er: Mat = expm(&r, 2);
    assert!((er[0][0] - th.cos()).abs() < 1e-14 && (er[1][0] - th.sin()).abs() < 1e-14);
    // A stiff decay with a source carried by a constant: y' = -L y + b, y(0) = y0.
    let lam: f64 = 1e6;
    let b: f64 = 3e6;
    let mut s: Mat = mat_zero();
    s[0][0] = -lam;
    s[0][1] = b;
    let es: Mat = expm(&s, 2);
    let y: f64 = es[0][0] * 7.0 + es[0][1] * 1.0;
    assert!((y - b / lam).abs() < 1e-11, "stiff decay to its fixed point: {}", y);
    // The constant's row stays exactly (0, 1).
    assert!(es[1][0] == 0.0 && es[1][1] == 1.0);
}

#[test]
fn richardson_recovers_a_planted_limit() {
    let limit: f64 = 0.031_612;
    let reading = |n: f64| -> f64 { limit + 0.4 / (n * n) - 7.0 / (n * n * n * n) };
    let c: Converged = richardson3(reading(100.0), reading(200.0), reading(400.0));
    assert!((c.value - limit).abs() < 1e-13, "extrapolated {} against {}", c.value, limit);
    // |r2 - r1| = 7 * (1/4 - 1/64) / 100^4 = 1.64e-8 for this planted series.
    assert!(c.estimate < 1e-7 && c.estimate > 1e-9);
}

#[test]
fn root_finder_on_a_known_zero() {
    let g = |x: f64| -> f64 { x.cos() };
    let r: Root = find_root(g, 1.0, 2.0, 1f64.cos(), 2f64.cos(), 1e-12, 1e-14);
    assert!(r.converged, "the search ran out after {} evaluations", r.evals);
    assert!((r.x - std::f64::consts::FRAC_PI_2).abs() < 1e-10, "root {}", r.x);
    // Handed two values of one sign, it must say so and not return a zero.
    let h = |x: f64| -> f64 { x * x + 1.0 };
    let none: Root = find_root(h, 0.0, 1.0, 1.0, 2.0, 1e-12, 1e-14);
    assert!(!none.converged && none.evals == 0);
}

#[test]
fn fitted_slope_of_an_exact_line() {
    let x: [f64; 5] = [10f64.ln(), 30f64.ln(), 100f64.ln(), 300f64.ln(), 1000f64.ln()];
    let mut y: [f64; 5] = [0.0; 5];
    for i in 0..5 {
        y[i] = 1.7 - 0.38 * x[i];
    }
    assert!((fit_slope(&x, &y) + 0.38).abs() < 1e-13);
}

#[test]
fn kappa_grid_is_log_uniform() {
    let g: Vec<f64> = kappa_grid();
    assert_eq!(g.len(), 61);
    assert!(rel(g[0], 1e-4) < 1e-12 && rel(g[60], 1e4) < 1e-12 && rel(g[30], 1.0) < 1e-12);
}

#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn kappa_grid_holds_the_records_peaks() {
    let g: Vec<f64> = kappa_grid();
    // Every peak the record names (posthoc_overshoot.json, kappa_peak) is a point of this grid.
    for pk in t5::PEAKS.iter() {
        let mut found: bool = false;
        for v in g.iter() {
            if rel(*v, pk.kappa_peak) < 1e-12 {
                found = true;
            }
        }
        assert!(found, "kappa_peak {} is not on the grid", pk.kappa_peak);
    }
}

#[test]
fn cp_matrix_entries() {
    let th: f64 = 0.6;
    let (e00, e11, e01) = e_entries(th, 1.0, 0.3);
    // The trace of E is eps1 whatever the phantom term.
    assert!((e00 + e11 - 1.0).abs() < 1e-15);
    // E = R Ep R^T: check one entry against the product written out.
    let (c, s) = (th.cos(), th.sin());
    let direct: f64 = (c * 1.0 - s * 0.3) * s + (c * 0.3) * c;
    assert!((e01 - direct).abs() < 1e-15);
    let (f00, f11, f01) = e_entries(0.0, 1.0, 0.3);
    assert!((f00 - 1.0).abs() < 1e-15 && f11.abs() < 1e-15 && (f01 - 0.3).abs() < 1e-15);
}

#[test]
fn generator_structure() {
    let co: Coef = coef_at(1.3);
    let mut m: Model = density(30.0, 0.3, 2.5);
    m.deps = 0.3;
    let g: Mat = generator(&m, &co);
    let w: f64 = m.k * co.w_unit;
    let (c, s) = (m.theta.cos(), m.theta.sin());
    // The washout takes the trace down at the rate W p^T N p: columns a, b, s of d(a + b)/dz.
    assert!((g[I_A][I_A] + g[I_B][I_A] + w * c * c).abs() < 1e-12 * w);
    assert!((g[I_A][I_B] + g[I_B][I_B] + w * s * s).abs() < 1e-12 * w);
    assert!((g[I_A][I_S] + g[I_B][I_S] + w * std::f64::consts::SQRT_2 * c * s).abs() < 1e-12 * w);
    // The (a, b, s) block is symmetric, and the reading appears once, on s alone.
    assert!((g[I_A][I_S] - g[I_S][I_A]).abs() < 1e-15 * w && (g[I_B][I_S] - g[I_S][I_B]).abs() < 1e-15 * w);
    assert!((g[I_S][I_S] + 0.5 * w + m.kappa).abs() < 1e-12 * (w + m.kappa));
    // The constant's row is empty.
    for j in 0..DIM {
        assert!(g[I_ONE][j] == 0.0);
    }
    // With the washout off, nothing connects s to the trace: reading does not write.
    let mut nw: Model = m;
    nw.plant = Plant::NoWashout;
    let gn: Mat = generator(&nw, &co);
    assert!(gn[I_A][I_S] == 0.0 && gn[I_B][I_S] == 0.0 && gn[I_A][I_A] == 0.0 && gn[I_B][I_B] == 0.0);
}

fn synthetic_curves() -> (Vec<f64>, Vec<f64>) {
    // gauge2.py: good = 1 - exp(-kappa/0.1); bump = min(good + 0.05 exp(-ln(kappa)^2), 1.2).
    let kg: Vec<f64> = kappa_grid();
    let mut good: Vec<f64> = Vec::new();
    let mut bump: Vec<f64> = Vec::new();
    for k in kg.iter() {
        let gv: f64 = 1.0 - (-*k / 0.1).exp();
        let lv: f64 = k.ln();
        let bv: f64 = gv + 0.05 * (-(lv * lv)).exp();
        good.push(gv);
        bump.push(if bv < 1.2 { bv } else { 1.2 });
    }
    (good, bump)
}

/// INSTRUMENT: the checker's verdicts and the closed-form values of the good curve. No
/// number of the record's output is compared here.
#[test]
fn monotone_checker_verdicts_on_synthetic_curves() {
    let (good, bump) = synthetic_curves();
    let cg: MonotoneCheck = monotone_check(&good, 1e-6);
    assert!(cg.monotone && cg.in_range, "the planted monotone curve must be called monotone");
    // Closed forms: smallest value 1 - exp(-1e-3), greatest 1 - exp(-1e5) = 1, no negative step.
    assert!(cg.min_step >= 0.0 && cg.min_step.abs() < 1e-12);
    assert!((cg.fmin - (1.0 - (-1e-3f64).exp())).abs() < 1e-12 && (cg.fmax - 1.0).abs() < 1e-12);
    let cb: MonotoneCheck = monotone_check(&bump, 1e-6);
    assert!(!cb.monotone && !cb.in_range, "the planted bump must fire the checker");
    assert!(cb.min_step < -1e-3 && cb.fmax > 1.04);
}

/// STAKED (P-MONO): the checker's numbers on the bump against what the record's checker
/// returned (gauge2.log, lines 7 and 8).
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn monotone_checker_matches_the_records_numbers() {
    let (good, bump) = synthetic_curves();
    let cg: MonotoneCheck = monotone_check(&good, 1e-6);
    assert!((cg.fmin - 0.000999500166624978).abs() < 1e-12);
    let cb: MonotoneCheck = monotone_check(&bump, 1e-6);
    assert!((cb.min_step + 0.012887947179102355).abs() < 1e-12 && (cb.fmax - 1.0499546000702376).abs() < 1e-12);
}

// =========================================================================================
// QUICK TESTS: the gates and the plants, on the coarse grid
// =========================================================================================

/// G3, the conservation gate: with the washout off the trace does not depend on kappa.
/// The record's own configuration (gauge.py: K = 10, theta = 0.6, phantom 0.3; kappa = 0.1,
/// 10, 1e3 against 0). Bar 1e-10 (draft, plants: about a hundred times the rounding expected
/// of the squarings).
#[test]
fn g3_reading_does_not_write() {
    let grids: Grids = make_grids_gauss(N0_QUICK);
    let mut m: Model = density(10.0, 0.5, 0.0);
    m.theta = 0.6;
    m.deps = 0.3;
    m.plant = Plant::NoWashout;
    let base: f64 = trace_final(&m, &grids).value;
    assert!(base.abs() > 1e-3, "the gate needs a trace to conserve: {}", base);
    let kappas: [f64; 3] = [0.1, 10.0, 1e3];
    for kap in kappas.iter() {
        let mut mk: Model = m;
        mk.kappa = *kap;
        let v: f64 = trace_final(&mk, &grids).value;
        assert!(rel(v, base) <= 1e-10, "kappa = {}: {:e}", kap, rel(v, base));
    }
}

/// G1 on one grid: at kappa = 0 the density matrix's trace IS the unflavoured equation, step
/// for step, so the two agree to rounding on any grid.
#[test]
fn g1_kappa_zero_is_the_unflavoured_equation() {
    let grid: Grid = make_grid_gauss(4 * N0_QUICK);
    let ks: [f64; 2] = [10.0, 100.0];
    let ps: [f64; 2] = [0.5, 0.15];
    let des: [f64; 2] = [0.0, 0.3];
    for k in ks.iter() {
        for p in ps.iter() {
            for de in des.iter() {
                let mut d: Model = density(*k, *p, 0.0);
                d.deps = *de;
                let mut u: Model = d;
                u.system = System::Unflavoured;
                let td: f64 = trace_of(&integrate(&d, &grid, false).x);
                let tu: f64 = trace_of(&integrate(&u, &grid, false).x);
                assert!(rel(td, tu) <= 1e-10, "K = {} p = {} deps = {}: {:e}", k, p, de, rel(td, tu));
            }
        }
    }
}

/// The tangent equations against the record's difference quotient, on one grid.
#[test]
fn tangent_agrees_with_the_difference_quotient() {
    let grid: Grid = make_grid_gauss(4 * N0_QUICK);
    let m: Model = density(10.0, 0.5, 0.0);
    let mut mt: Model = m;
    mt.tangent = true;
    let tangent: f64 = trace_tangent_of(&integrate(&mt, &grid, false).x);
    let quotient: f64 = slope_by_differences(&m, &grid, 1e-4);
    assert!(rel(quotient, tangent) <= 1e-5, "{} against {}", quotient, tangent);
    assert!(tangent > 0.0, "the slope must be positive: {}", tangent);
}

/// STAKED: the tangent's value at the record's point against the record's rough slope.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn tangent_is_near_the_records_slope() {
    let grid: Grid = make_grid_gauss(4 * N0_QUICK);
    let mut mt: Model = density(10.0, 0.5, 0.0);
    mt.tangent = true;
    let tangent: f64 = trace_tangent_of(&integrate(&mt, &grid, false).x);
    assert!(tangent > 0.1 && tangent < 0.4, "the record's slope at this point is 0.2271: {}", tangent);
}

/// P-DOUBLE (the record's) and P-SIGN: the first-order slope is 2 and -1 times the model's.
/// On paper both are exact, because kappa enters the generator linearly.
#[test]
fn plant_double_and_sign_flip_land_at_two_and_minus_one() {
    let grid: Grid = make_grid_gauss(2 * N0_QUICK);
    let mut m: Model = density(30.0, 0.3, 0.0);
    m.tangent = true;
    let s_model: f64 = trace_tangent_of(&integrate(&m, &grid, false).x);
    let mut md: Model = m;
    md.plant = Plant::Double;
    let s_double: f64 = trace_tangent_of(&integrate(&md, &grid, false).x);
    let mut mf: Model = m;
    mf.plant = Plant::SignFlip;
    let s_flip: f64 = trace_tangent_of(&integrate(&mf, &grid, false).x);
    assert!((s_double / s_model - 2.0).abs() < 1e-9, "double: {}", s_double / s_model);
    assert!((s_flip / s_model + 1.0).abs() < 1e-9, "sign flip: {}", s_flip / s_model);
    // Both are outside A1's band [0.995, 1.005], which is what a plant is for.
    assert!(!(0.995..=1.005).contains(&(s_double / s_model)));
    assert!(!(0.995..=1.005).contains(&(s_flip / s_model)));
}

/// P-ORDER: -kappa [I_tau, N] in place of the double commutator. On paper its first-order
/// slope is ZERO (the antisymmetric part starts at zero and feeds back only at second
/// order), so the measured ratio lands at 0, far outside A1's band.
#[test]
fn plant_single_commutator_lands_at_zero() {
    let grid: Grid = make_grid_gauss(2 * N0_QUICK);
    let m: Model = density(30.0, 0.3, 0.0);
    let mut mt: Model = m;
    mt.tangent = true;
    let s_model: f64 = trace_tangent_of(&integrate(&mt, &grid, false).x);
    let mut mp: Model = m;
    mp.plant = Plant::SingleCommutator;
    let s_plant: f64 = slope_by_differences(&mp, &grid, 1e-4);
    let ratio: f64 = s_plant / s_model;
    assert!(ratio.abs() < 0.01, "single commutator: ratio {}", ratio);
    assert!(!(0.995..=1.005).contains(&ratio));
}

/// P-HALF, both ways. On paper (the record's own strong-washout formula, good to 2-7 % by
/// its G4): W{P,N} moves the kappa = 0 trace by about -0.57 at K = 10 and -0.54 at K = 100;
/// (W/4){P,N} by about +1.49 and +1.19. G1's bar is 1e-7; the plant's bar is 0.2.
#[test]
fn plant_washout_half_fires_g1() {
    let grid: Grid = make_grid_gauss(2 * N0_QUICK);
    let ks: [f64; 2] = [10.0, 100.0];
    for k in ks.iter() {
        let d: Model = density(*k, 0.5, 0.0);
        let mut u: Model = d;
        u.system = System::Unflavoured;
        let tu: f64 = trace_of(&integrate(&u, &grid, false).x);
        let mut no_half: Model = d;
        no_half.plant = Plant::WashoutNoHalf;
        let mut quarter: Model = d;
        quarter.plant = Plant::WashoutQuarter;
        let shift_no_half: f64 = trace_of(&integrate(&no_half, &grid, false).x) / tu - 1.0;
        let shift_quarter: f64 = trace_of(&integrate(&quarter, &grid, false).x) / tu - 1.0;
        assert!(shift_no_half < -0.2, "K = {}: W{{P,N}} shift {}", k, shift_no_half);
        assert!(shift_quarter > 0.2, "K = {}: (W/4){{P,N}} shift {}", k, shift_quarter);
    }
}

/// G7, the record's PNP plant: the projective washout moves an intermediate trace by 13.06
/// (gauge.log line 27), against a bar of 1e-2. Coarse grid: only the bar is asserted here.
#[test]
fn plant_pnp_moves_an_intermediate_trace() {
    let grid: Grid = make_grid_gauss(2 * N0_QUICK);
    let mut m: Model = density(30.0, 0.3, 3.0);
    m.deps = 0.3;
    let mut mp: Model = m;
    mp.plant = Plant::Pnp;
    let t_ok: f64 = trace_of(&integrate(&m, &grid, false).x);
    let t_pnp: f64 = trace_of(&integrate(&mp, &grid, false).x);
    let shift: f64 = (t_pnp / t_ok - 1.0).abs();
    assert!(shift >= 1e-2, "PNP shift {}", shift);
}

/// STAKED: the PNP shift against the record's 13.06.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn plant_pnp_shift_is_near_the_records() {
    let grid: Grid = make_grid_gauss(2 * N0_QUICK);
    let mut m: Model = density(30.0, 0.3, 3.0);
    m.deps = 0.3;
    let mut mp: Model = m;
    mp.plant = Plant::Pnp;
    let t_ok: f64 = trace_of(&integrate(&m, &grid, false).x);
    let t_pnp: f64 = trace_of(&integrate(&mp, &grid, false).x);
    let shift: f64 = (t_pnp / t_ok - 1.0).abs();
    assert!(shift > 10.0 && shift < 16.0, "the record reads 13.06 here: {}", shift);
}

// =========================================================================================
// THE STAKED REPRODUCTION (optimised build; `-- --ignored --nocapture`)
// =========================================================================================

/// The record's gauges G1, G2, G4, G6, G7 (gauge.log lines 1-27; gauge.py).
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_gauges() {
    let grids: Grids = make_grids_gauss(N0);
    let mut rep: Report = Report::new("gauges G1, G2, G4, G6, G7");
    let ks: [f64; 2] = [10.0, 100.0];
    let ps: [f64; 2] = [0.5, 0.15];
    let des: [f64; 2] = [0.0, 0.3];
    // G2 as banked, in gauge.log's order (lines 9-16): |Tr(kappa = 1e6) / flavoured - 1|.
    let g2_record: [f64; 8] = [
        2.0301229675112609e-07,
        2.0301229408659083e-07,
        3.98776814902746e-08,
        5.063587862341734e-07,
        7.908109100895899e-08,
        7.908112054089145e-08,
        2.382428518910018e-07,
        1.15970360203832e-07,
    ];
    let mut row: usize = 0;
    for k in ks.iter() {
        for p in ps.iter() {
            for de in des.iter() {
                let mut d: Model = density(*k, *p, 0.0);
                d.deps = *de;
                let mut u: Model = d;
                u.system = System::Unflavoured;
                let mut fl: Model = d;
                fl.system = System::Flavoured;
                let mut dinf: Model = d;
                dinf.kappa = 1e6;
                let t0: Converged = trace_final(&d, &grids);
                let tu: Converged = trace_final(&u, &grids);
                let tf: Converged = trace_final(&fl, &grids);
                let ti: Converged = trace_final(&dinf, &grids);
                let tag: String = format!("K={} p={} deps={}", k, p, de);
                rep.converged(&format!("G1 {} density", tag), &t0, t0.value);
                rep.converged(&format!("G1 {} unflavoured", tag), &tu, tu.value);
                rep.converged(&format!("G2 {} flavoured", tag), &tf, tf.value);
                rep.converged(&format!("G2 {} kappa 1e6", tag), &ti, ti.value);
                // G1: the record's band is 1e-7 and it read at most 5.1e-14; ours is bounded
                // by its own convergence.
                rep.check(&format!("G1 {}", tag), t0.value, tu.value, 1e-8, true);
                // G2: a difference of two traces, each within TOL_TRACE_REL.
                rep.check(&format!("G2 {}", tag), (ti.value / tf.value - 1.0).abs(), g2_record[row], TOL_RATIO_REL, false);
                row += 1;
            }
        }
    }
    // G4 (gauge.log lines 20-22): unflavoured efficiency over the record's analytic anchor.
    let g4: [(f64, f64); 3] = [(10.0, 0.9803358110858515), (30.0, 0.9528473355379314), (100.0, 0.9282392922973016)];
    for (k, banked) in g4.iter() {
        let mut u: Model = density(*k, 0.5, 0.0);
        u.system = System::Unflavoured;
        let tu: Converged = trace_final(&u, &grids);
        rep.converged(&format!("G4 K={}", k), &tu, tu.value);
        rep.check(&format!("G4 K={}", k), tu.value / bdr_efficiency(*k), *banked, TOL_TRACE_REL, true);
    }
    // G6 (gauge.log line 25): slope over S1 at K = 30, p = 0.3; the record's is a difference
    // quotient and reads 0.9999998879.
    let m6: Model = density(30.0, 0.3, 0.0);
    let slope: Converged = trace_slope(&m6, &grids);
    let s1: Converged = first_order_slope(&m6, &grids);
    rep.converged("G6 slope", &slope, slope.value);
    rep.converged("G6 S1", &s1, s1.value);
    rep.check("G6 slope/S1 against the record's", slope.value / s1.value, 0.9999998879081154, tol_a1_slope_rel(30.0) + TOL_S1_REL, false);
    // G7 (gauge.log line 27): the PNP plant's shift, 13.059124533769992.
    let mut m7: Model = density(30.0, 0.3, 3.0);
    m7.deps = 0.3;
    let mut m7p: Model = m7;
    m7p.plant = Plant::Pnp;
    let t_ok: Converged = trace_final(&m7, &grids);
    let t_pnp: Converged = trace_final(&m7p, &grids);
    rep.converged("G7 model", &t_ok, t_ok.value);
    rep.converged("G7 plant", &t_pnp, t_pnp.value);
    rep.check("G7 PNP shift", (t_pnp.value / t_ok.value - 1.0).abs(), 13.059124533769992, 3e-8, true);
    rep.finish(21);
}

/// A1: the first-order slope on twelve rows (arms.log lines 1-12).
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_a1_first_order_slope() {
    let grids: Grids = make_grids_gauss(N0);
    let mut rep: Report = Report::new("A1, twelve rows");
    let mut worst_from_one: f64 = 0.0;
    for r in t5::A1.iter() {
        let mut m: Model = density(r.k, r.p, 0.0);
        m.deps = r.deps;
        let slope: Converged = trace_slope(&m, &grids);
        let s1: Converged = first_order_slope(&m, &grids);
        let tag: String = format!("K={} p={} deps={}", r.k, r.p, r.deps);
        rep.converged(&format!("A1 {} slope", tag), &slope, slope.value);
        rep.converged(&format!("A1 {} S1", tag), &s1, s1.value);
        rep.check(&format!("A1 {} slope", tag), slope.value, r.slope, tol_a1_slope_rel(r.k), true);
        rep.check(&format!("A1 {} S1", tag), s1.value, r.s1, TOL_S1_REL, true);
        let ratio: f64 = slope.value / s1.value;
        // The arm's own band, on our numbers: PASS in the record, so PASS here.
        rep.require(&format!("A1 {} ratio {} within [0.995, 1.005]", tag, ratio), (0.995..=1.005).contains(&ratio));
        if (ratio - 1.0).abs() > worst_from_one {
            worst_from_one = (ratio - 1.0).abs();
        }
    }
    // The draft's recorded prediction P1 (not a stake of the reproduction): with the slope
    // taken from the tangent equations, the ratio is 1 to within 5e-8 on every row, closer
    // than the record's 1.0e-7 to 3.1e-7, because the record's departure is its difference
    // quotient's own error.
    rep.note(format!(
        "prediction P1: largest |slope/S1 - 1| over the twelve rows = {:e}; P1 {} (bar 5e-8)",
        worst_from_one,
        if worst_from_one <= 5e-8 { "HELD" } else { "FAILED" }
    ));
    rep.finish(36);
}

/// The advance predictions (predict.log lines 1-18): the two limits, S1, kappa0, the
/// predicted crossovers and the three predicted slopes in ln K.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_predictions() {
    let grids: Grids = make_grids_gauss(N0);
    let mut rep: Report = Report::new("predictions, fifteen rows and three slopes");
    let mut ours_half: Vec<f64> = Vec::new();
    for r in t5::PRED.iter() {
        let pr: Prediction = predict(r.p, r.k, &grids);
        let tag: String = format!("p={} K={}", r.p, r.k);
        rep.converged(&format!("{} Tr0", tag), &pr.tr0, pr.tr0.value);
        rep.converged(&format!("{} Tr_inf", tag), &pr.tr_inf, pr.tr_inf.value);
        rep.converged(&format!("{} S1", tag), &pr.s1, pr.s1.value);
        rep.check(&format!("{} Tr0 (unflavoured)", tag), pr.tr0.value, r.tr0, TOL_TRACE_REL, true);
        rep.check(&format!("{} Tr_inf (flavoured)", tag), pr.tr_inf.value, r.tr_inf, TOL_TRACE_REL, true);
        rep.check(&format!("{} S1", tag), pr.s1.value, r.s1, TOL_S1_REL, true);
        rep.check(&format!("{} kappa0", tag), pr.kappa0, r.kappa0, TOL_PRED_REL, true);
        rep.check(&format!("{} kappa_half_pred", tag), pr.kappa_half_pred, r.kappa_half_pred, TOL_PRED_REL, true);
        rep.check(&format!("{} kappa90_pred", tag), pr.kappa90_pred, r.kappa90_pred, TOL_PRED_REL, true);
        rep.check(&format!("{} BDR edge", tag), pr.bdr_edge, r.bdr_edge, TOL_BESSEL_REL, true);
        ours_half.push(pr.kappa_half_pred);
    }
    // Three fitted slopes, five K each, in the record's row order (p = 0.5, 0.3, 0.15).
    for (j, sp) in t5::SLOPE_PRED.iter().enumerate() {
        let mut x: Vec<f64> = Vec::new();
        let mut y: Vec<f64> = Vec::new();
        for i in 0..5 {
            let row: &t5::PredRow = &t5::PRED[5 * j + i];
            rep.require(&format!("row order: p of row {} is {}", 5 * j + i, sp.0), row.p == sp.0);
            x.push(row.k.ln());
            y.push(ours_half[5 * j + i].ln());
        }
        rep.check(&format!("predicted slope at p={}", sp.0), fit_slope(&x, &y), sp.1, TOL_FIT_PRED_ABS, false);
    }
    rep.finish(123);
}

/// The fifteen curves and the four arms read from them: A2, A2s, A3, A4, and the record's
/// post-hoc overshoot table (arms.log lines 13-27; analyze.log; posthoc_overshoot.json).
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_curves_and_arms() {
    let grids: Grids = make_grids_gauss(N0);
    let kg: Vec<f64> = kappa_grid();
    let mut rep: Report = Report::new("fifteen curves; arms A2, A2s, A3, A4; the overshoot table");
    let mut half: Vec<f64> = Vec::new();
    let mut a3_failed_rows: Vec<String> = Vec::new();
    let mut a2_staked: usize = 0;
    let mut a2_staked_ok: usize = 0;
    let mut non_monotone: Vec<String> = Vec::new();
    let mut monotone_rows: Vec<String> = Vec::new();
    for (idx, c) in t5::CURVES.iter().enumerate() {
        let pr: &t5::PredRow = &t5::PRED[idx];
        let pk: &t5::PeakRow = &t5::PEAKS[idx];
        let tag: String = format!("p={} K={}", c.p, c.k);
        rep.require(&format!("{}: the three tables are in one row order", tag), pr.p == c.p && pr.k == c.k && pk.p == c.p && pk.k == c.k);
        let m: Model = model_of(c);
        let cur: Curve = fcurve(&m, &grids);
        if !(cur.worst_relative_estimate <= TOL_OURS_REL) {
            rep.voids.push(format!("{}: worst trace estimate on the curve {:e}", tag, cur.worst_relative_estimate));
        }
        rep.check(&format!("{} Tr0", tag), cur.tr0.value, c.tr0, TOL_TRACE_REL, true);
        rep.check(&format!("{} Tr_inf (kappa = 1e7)", tag), cur.tr_inf.value, c.tr_inf, TOL_TRACE_REL, true);
        for i in 0..KAPPA_POINTS {
            rep.check(&format!("{} f at kappa={:e}", tag, kg[i]), cur.f[i], c.f[i], TOL_F_ABS, false);
        }
        let mc: MonotoneCheck = monotone_check(&cur.f, 1e-6);
        rep.check(&format!("{} min step", tag), mc.min_step, c.min_step, TOL_STEP_ABS, false);
        rep.check(&format!("{} fmin", tag), mc.fmin, c.fmin, TOL_F_ABS, false);
        rep.check(&format!("{} fmax", tag), mc.fmax, c.fmax, TOL_F_ABS, false);
        rep.require(&format!("{} monotone flag is the record's ({})", tag, c.monotone), mc.monotone == c.monotone);
        rep.require(&format!("{} in-range flag is the record's ({})", tag, c.in_range), mc.in_range == c.in_range);
        if mc.monotone && mc.in_range {
            monotone_rows.push(tag.clone());
        } else {
            non_monotone.push(tag.clone());
        }

        // The two crossovers, each with a tolerance from this curve's own slope at its bracket.
        let levels: [(f64, f64, &str); 2] = [(0.5, c.kappa_half, "kappa_half"), (0.9, c.kappa90, "kappa90")];
        let mut ours_half: f64 = f64::NAN;
        let mut ours_90: f64 = f64::NAN;
        for (level, banked, name) in levels.iter() {
            let mut first: usize = 0;
            for i in 0..KAPPA_POINTS {
                if cur.f[i] >= *level {
                    first = i;
                    break;
                }
            }
            match kappa_at(*level, &m, &cur, &grids) {
                Some(kv) => {
                    let slope: f64 = if first > 0 { ((cur.f[first] - cur.f[first - 1]) / (kg[first] / kg[first - 1]).ln()).abs() } else { f64::NAN };
                    let tol: f64 = TOL_KAPPA_BASE + TOL_F_ABS / slope;
                    rep.check(&format!("{} {}", tag, name), kv, *banked, tol, true);
                    if *level == 0.5 {
                        ours_half = kv;
                    } else {
                        ours_90 = kv;
                    }
                }
                None => rep.failures.push(format!("{} {}: no converged crossing of {} within the grid", tag, name, level)),
            }
        }
        half.push(ours_half);

        // A2, per row: the record staked thirteen; (p = 0.5, K = 10) and (p = 0.5, K = 100)
        // were seen before its freeze and are reported only.
        let seen: bool = c.p == 0.5 && (c.k == 10.0 || c.k == 100.0);
        let q2: f64 = ours_half / pr.kappa_half_pred;
        if !seen {
            a2_staked += 1;
            if (0.5..=2.0).contains(&q2) {
                a2_staked_ok += 1;
            }
        }
        // A3, per row: 0.4 <= kappa90/kappa90_pred <= 2.5 AND kappa90 <= edge/3.
        let q3: f64 = ours_90 / pr.kappa90_pred;
        let under_edge: bool = ours_90 <= pr.bdr_edge / 3.0;
        if !((0.4..=2.5).contains(&q3) && under_edge) {
            a3_failed_rows.push(format!("{} (ratio {:.4}, kappa90 {:.4} against edge/3 {:.4})", tag, q3, ours_90, pr.bdr_edge / 3.0));
        }
        if c.p == 0.15 && c.k == 10.0 {
            // The record's one failing row fails on the edge clause alone: 2.13 > 1.87, ratio 1.97.
            rep.require("A3 p=0.15 K=10: the ratio clause holds", (0.4..=2.5).contains(&q3));
            rep.require("A3 p=0.15 K=10: the edge clause FAILS", !under_edge);
        }

        // The record's post-hoc overshoot table: the grid maximum, where it is, and two ratios.
        let ip: usize = argmax(&cur.f);
        rep.check(&format!("{} kappa of the grid maximum", tag), kg[ip], pk.kappa_peak, 1e-12, true);
        rep.check(&format!("{} fmax (overshoot table)", tag), cur.f[ip], pk.fmax, TOL_F_ABS, false);
        rep.check(&format!("{} Tr_peak/Tr_inf", tag), cur.tr[ip].value / cur.tr_inf.value, pk.tr_peak_over_tr_inf, TOL_RATIO_REL, true);
        rep.check(&format!("{} Tr_peak/Tr0", tag), cur.tr[ip].value / cur.tr0.value, pk.tr_peak_over_tr0, TOL_RATIO_REL, true);
    }

    // A2: PASS in the record (13 staked rows, all within [0.5, 2.0]).
    rep.require(&format!("A2 PASSES as in the record: {} of {} staked rows within band", a2_staked_ok, a2_staked), a2_staked == 13 && a2_staked_ok == 13);

    // A2s: three fitted slopes (analyze.log line 3), each within the record's band of its
    // prediction +- 0.15, and each equal to the record's.
    let a2s_record: [f64; 3] = [-0.3791897667662681, -0.4028627709925757, -0.4431819507422699];
    for (j, sp) in t5::SLOPE_PRED.iter().enumerate() {
        let mut x: Vec<f64> = Vec::new();
        let mut y: Vec<f64> = Vec::new();
        for i in 0..5 {
            x.push(t5::CURVES[5 * j + i].k.ln());
            y.push(half[5 * j + i].ln());
        }
        let sl: f64 = fit_slope(&x, &y);
        rep.check(&format!("A2s slope at p={}", sp.0), sl, a2s_record[j], TOL_FIT_ABS, false);
        rep.require(&format!("A2s p={} PASSES as in the record: {} within {} +- 0.15", sp.0, sl, sp.1), sl >= sp.1 - 0.15 && sl <= sp.1 + 0.15);
    }

    // A3: KILLED in the record, by exactly one row.
    rep.note(format!("A3 rows out of band: {:?}", a3_failed_rows));
    rep.require("A3 is KILLED as in the record: exactly one row out of band", a3_failed_rows.len() == 1);
    rep.require("A3: that row is p=0.15 K=10", a3_failed_rows.len() == 1 && a3_failed_rows[0].starts_with("p=0.15 K=10 "));

    // A4: KILLED in the record, by fourteen curves of fifteen.
    rep.note(format!("A4 curves the checker passes: {:?}", monotone_rows));
    rep.require("A4 is KILLED as in the record: fourteen curves fail the checker", non_monotone.len() == 14);
    rep.require("A4: the one curve that passes is p=0.15 K=10", monotone_rows.len() == 1 && monotone_rows[0] == "p=0.15 K=10");
    rep.finish(1138);
}

/// The four phantom curves (delta-epsilon = 0.3; unstaked in the record; arms.log lines 28-31).
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_phantom_curves() {
    let grids: Grids = make_grids_gauss(N0);
    let kg: Vec<f64> = kappa_grid();
    let mut rep: Report = Report::new("four phantom curves");
    for c in t5::PHANTOM.iter() {
        let tag: String = format!("phantom p={} K={}", c.p, c.k);
        let m: Model = model_of(c);
        let cur: Curve = fcurve(&m, &grids);
        if !(cur.worst_relative_estimate <= TOL_OURS_REL) {
            rep.voids.push(format!("{}: worst trace estimate on the curve {:e}", tag, cur.worst_relative_estimate));
        }
        rep.check(&format!("{} Tr0", tag), cur.tr0.value, c.tr0, TOL_TRACE_REL, true);
        rep.check(&format!("{} Tr_inf", tag), cur.tr_inf.value, c.tr_inf, TOL_TRACE_REL, true);
        for i in 0..KAPPA_POINTS {
            rep.check(&format!("{} f at kappa={:e}", tag, kg[i]), cur.f[i], c.f[i], TOL_F_ABS, false);
        }
        let mc: MonotoneCheck = monotone_check(&cur.f, 1e-6);
        rep.check(&format!("{} min step", tag), mc.min_step, c.min_step, TOL_STEP_ABS, false);
        rep.check(&format!("{} fmax", tag), mc.fmax, c.fmax, TOL_F_ABS, false);
        rep.require(&format!("{} monotone flag is the record's", tag), mc.monotone == c.monotone);
        rep.require(&format!("{} in-range flag is the record's", tag), mc.in_range == c.in_range);
    }
    rep.finish(268);
}

/// The record's two posability plants (gauge2.log): each must fire the arm it guards, and
/// each midpoint must be the record's.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_record_plants_fire() {
    let grids: Grids = make_grids_gauss(N0);
    let kg: Vec<f64> = kappa_grid();
    let mut rep: Report = Report::new("the record's W-scaled and K-scaled plants");
    let ks: [f64; 2] = [10.0, 100.0];
    let plants: [(Plant, [f64; 2], f64, &str); 2] = [
        (Plant::WScaled, t5::WSCALED_KAPPA_HALF, t5::WSCALED_SLOPE, "W-scaled"),
        (Plant::KScaled, t5::KSCALED_KAPPA_HALF, t5::KSCALED_SLOPE, "K-scaled"),
    ];
    for (plant, banked, banked_slope, name) in plants.iter() {
        let mut ours: [f64; 2] = [f64::NAN; 2];
        for j in 0..2 {
            let mut m: Model = density(ks[j], 0.5, 0.0);
            m.theta = std::f64::consts::FRAC_PI_4;
            m.plant = *plant;
            let cur: Curve = fcurve(&m, &grids);
            let mut first: usize = 0;
            for i in 0..KAPPA_POINTS {
                if cur.f[i] >= 0.5 {
                    first = i;
                    break;
                }
            }
            match kappa_at(0.5, &m, &cur, &grids) {
                Some(kv) => {
                    let slope: f64 = if first > 0 { ((cur.f[first] - cur.f[first - 1]) / (kg[first] / kg[first - 1]).ln()).abs() } else { f64::NAN };
                    rep.check(&format!("{} kappa_half at K={}", name, ks[j]), kv, banked[j], TOL_KAPPA_BASE + TOL_F_ABS / slope, true);
                    ours[j] = kv;
                }
                None => rep.failures.push(format!("{} at K={}: no converged crossing of 0.5", name, ks[j])),
            }
        }
        let sl: f64 = (ours[1] / ours[0]).ln() / 10f64.ln();
        rep.check(&format!("{} slope between K=10 and K=100", name), sl, *banked_slope, 2.0 * 3e-6 / 10f64.ln(), false);
        if *plant == Plant::WScaled {
            // Guards A2: at p = 0.5, K = 10 the planted midpoint over the frozen prediction
            // (0.14622) is 4.42, outside [0.5, 2].
            let q: f64 = ours[0] / t5::PRED[0].kappa_half_pred;
            rep.require(&format!("the W-scaled plant FIRES A2: ratio {} outside [0.5, 2]", q), !(0.5..=2.0).contains(&q));
        } else {
            // Guards A2s: the planted slope +0.492 is outside the band of -0.3429 +- 0.15.
            let sp: f64 = t5::SLOPE_PRED[0].1;
            rep.require(&format!("the K-scaled plant FIRES A2s: slope {} outside {} +- 0.15", sl, sp), !(sl >= sp - 0.15 && sl <= sp + 0.15));
        }
    }
    rep.finish(8);
}

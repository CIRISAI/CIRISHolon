//! Outside referees for the FINE solver of `KmWorld`: exact solutions computed here from
//! formulas, never from a previous run of the code. All worlds run with
//! `coarse_enabled = false` and `adiabatic_zero_drag = true`.

use holon_render::km_world::{KmWorld, DOMAIN_M, DX_M, EQ_DEPTH_M, GRID_N};

const G: f64 = 9.81; // gravity_g is 1.0

/// A calm fine-solver world with `h(x)` (x in metres at cell centres, uniform in z).
fn world(h_of_x: impl Fn(f64) -> f64) -> KmWorld {
    let mut w = KmWorld::new(300.0);
    w.coarse_enabled = false;
    w.adiabatic_zero_drag = true;
    w.hu.fill(0.0);
    w.hv.fill(0.0);
    w.slosh_ax = 0.0;
    w.slosh_az = 0.0;
    for iz in 0..GRID_N {
        for ix in 0..GRID_N {
            let x = (ix as f64 + 0.5) * DX_M as f64;
            w.h[iz * GRID_N + ix] = h_of_x(x) as f32;
        }
    }
    w.shard_certified.fill(false);
    w.certified_coarse_shards = 0;
    w.update_telemetry();
    w
}

/// R1. Standing-wave period, linear shallow water.
///
/// Initial state: at rest, h = 500 + A cos(pi x / L), A = 0.5 m, L = 1000 m.
/// Exact (linear long-wave theory): the mode oscillates with period
/// T = 2 L / sqrt(g * 500), about 28.56 s, so the amplitude coefficient
/// a(t) = (2/N) sum_k (h_k - 500) cos(pi x_k / L) first crosses zero going down at T/4.
/// Stake: measured T/4 (linear interpolation between frames) within 1 % of exact.
/// Unstaked: |a(T/2)| / A (1.0 for the exact solution; less is the scheme's damping).
///
/// The stake and the exact-solution code were committed before the first run.
///
/// READ 2026-11-29: measured T/4 = 7.1391 s against exact 7.1392 s (rel err 0.0014 %, stake 1 %: held). Unstaked: |a(T/2)|/A = 0.98377 (a(T/2) = -0.491883 m), i.e. 1.6 % amplitude loss by half a period.
#[test]
fn r1_standing_wave_period() {
    let (amp, len) = (0.5f64, DOMAIN_M);
    let t_exact = 2.0 * len / (G * 500.0).sqrt();
    assert!(t_exact > 28.5 && t_exact < 28.6, "exact period {t_exact} outside paper-checked 28.5..28.6");
    let quarter_exact = t_exact / 4.0;

    let mut w = world(|x| EQ_DEPTH_M as f64 + amp * (std::f64::consts::PI * x / len).cos());
    let coef = |w: &KmWorld| -> f64 {
        // mean over every cell of (h - 500) cos(pi x / L), times 2 (the cos^2 mean is 1/2)
        let mut s = 0.0f64;
        for iz in 0..GRID_N {
            for ix in 0..GRID_N {
                let x = (ix as f64 + 0.5) * DX_M as f64;
                s += (w.h[iz * GRID_N + ix] as f64 - 500.0) * (std::f64::consts::PI * x / len).cos();
            }
        }
        2.0 * s / (GRID_N * GRID_N) as f64
    };

    let mut series: Vec<(f64, f64)> = vec![(w.sim_time_s, coef(&w))];
    eprintln!("R1 start: sim_time = {:.4} s, a(0) = {:.6} m (A = {amp})", series[0].0, series[0].1);
    let mut crossing: Option<f64> = None;
    let mut a_half: Option<f64> = None;
    let t_end = t_exact * 0.6;
    let mut frames = 0usize;
    while w.sim_time_s < t_end && frames < 20000 {
        let before = *series.last().unwrap();
        w.step(0.016);
        frames += 1;
        let now = (w.sim_time_s, coef(&w));
        series.push(now);
        if crossing.is_none() && before.1 > 0.0 && now.1 <= 0.0 {
            let f = before.1 / (before.1 - now.1);
            crossing = Some(before.0 + f * (now.0 - before.0));
        }
        let half = t_exact / 2.0;
        if a_half.is_none() && before.0 < half && now.0 >= half {
            let f = (half - before.0) / (now.0 - before.0);
            a_half = Some(before.1 + f * (now.1 - before.1));
        }
    }
    let q = crossing.expect("amplitude never crossed zero downward");
    let rel = (q - quarter_exact).abs() / quarter_exact;
    eprintln!("R1 frames = {frames}");
    eprintln!("R1 T/4 exact = {quarter_exact:.4} s  measured = {q:.4} s  rel err = {:.4} %  (stake 1 %)", rel * 100.0);
    eprintln!("R1 exact T = {t_exact:.4} s, measured T = {:.4} s", 4.0 * q);
    let ah = a_half.expect("never reached T/2");
    eprintln!("R1 (unstaked) |a(T/2)|/A = {:.5}  (exact 1.0), a(T/2) = {ah:.6} m", ah.abs() / amp);
    assert!(rel < 0.01, "R1: T/4 measured {q} vs exact {quarter_exact}, rel {rel}");
}

/// Stoker's middle state for the wet-bed dam break: (h_m, u_m, s).
fn stoker(hl: f64, hr: f64) -> (f64, f64, f64, f64) {
    let f = |h: f64| 2.0 * ((G * hl).sqrt() - (G * h).sqrt()) - (h - hr) * (G * (h + hr) / (2.0 * h * hr)).sqrt();
    let (mut lo, mut hi) = (hr, hl);
    assert!(f(lo) > 0.0 && f(hi) < 0.0, "bisection bracket fails");
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if f(mid) > 0.0 { lo = mid } else { hi = mid }
    }
    let hm = 0.5 * (lo + hi);
    let um = 2.0 * ((G * hl).sqrt() - (G * hm).sqrt());
    let s = hm * um / (hm - hr);
    (hm, um, s, f(hm).abs())
}

/// R2. Dam break over a wet bed (Stoker's solution).
///
/// Initial state: at rest, h = 510 for x < 500 m, h = 490 for x > 500 m. Exact (Stoker 1957,
/// the standard shallow-water Riemann solution): h_m solves
/// 2 (sqrt(g hL) - sqrt(g h_m)) = (h_m - hR) sqrt(g (h_m + hR) / (2 h_m hR)) by bisection;
/// u_m = 2 (sqrt(g hL) - sqrt(g h_m)); shock speed s = h_m u_m / (h_m - hR).
/// Run to sim_time about 2.0 s. On the centre row, plateau = cells with x between
/// 500 + 0.25 (u_m - c_m) t and 500 + 0.75 s t (c_m = sqrt(g h_m)).
/// Stakes: plateau mean depth within 0.05 m of h_m; plateau mean hu/h within 2 % of u_m;
/// shock position (x where h crosses (h_m + h_R)/2) within 2 cells (7.8 m) of 500 + s t.
/// Unstaked: shock width in cells between the 10 % and 90 % points of the jump.
///
/// The stake and the exact-solution code were committed before the first run.
///
/// READ 2026-11-29: plateau window 465.68..605.58 m (36 cells), t = 2.0000 s. Plateau depth 499.92174 vs exact 499.94981, err 0.028 m (stake 0.05: held). Plateau velocity 1.39745 vs 1.40081 m/s, rel err 0.24 % (stake 2 %: held). Shock position 640.439 vs 640.774 m, 0.086 cells off (stake 2 cells: held). Unstaked: 10-90 % shock width 13.76 cells (exact 1).
#[test]
fn r2_dam_break_stoker() {
    let (hl, hr) = (510.0f64, 490.0f64);
    let (hm, um, s, resid) = stoker(hl, hr);
    assert!(hr < hm && hm < hl, "h_m = {hm} not in ({hr},{hl})");
    assert!(um > 0.0, "u_m = {um} not positive");
    assert!(s > um, "s = {s} not above u_m = {um}");
    assert!(resid < 1e-9, "bisection residual {resid}");
    let cm = (G * hm).sqrt();
    eprintln!("R2 exact: h_m = {hm:.6} m, u_m = {um:.6} m/s, s = {s:.4} m/s, c_m = {cm:.4}, residual = {resid:.2e}");

    let mut w = world(|x| if x < 500.0 { hl } else { hr });
    let mut frames = 0;
    while w.sim_time_s < 2.0 && frames < 5000 {
        w.step(0.016);
        frames += 1;
    }
    let t = w.sim_time_s;
    eprintln!("R2 frames = {frames}, t = {t:.4} s");
    let (xlo, xhi) = (500.0 + 0.25 * (um - cm) * t, 500.0 + 0.75 * s * t);
    let row = GRID_N / 2;
    let xc = |ix: usize| (ix as f64 + 0.5) * DX_M as f64;
    let cells: Vec<usize> = (0..GRID_N).filter(|&ix| xc(ix) >= xlo && xc(ix) <= xhi).collect();
    eprintln!("R2 plateau window x in [{xlo:.2}, {xhi:.2}] m = {} cells", cells.len());
    assert!(cells.len() >= 20, "plateau window has only {} cells; widen the run time", cells.len());
    let hs: Vec<f64> = (0..GRID_N).map(|ix| w.h[row * GRID_N + ix] as f64).collect();
    let us: Vec<f64> = (0..GRID_N).map(|ix| w.hu[row * GRID_N + ix] as f64 / hs[ix]).collect();
    let n = cells.len() as f64;
    let h_mean = cells.iter().map(|&i| hs[i]).sum::<f64>() / n;
    let u_mean = cells.iter().map(|&i| us[i]).sum::<f64>() / n;
    let h_err = (h_mean - hm).abs();
    let u_rel = (u_mean - um).abs() / um;
    eprintln!("R2 plateau depth: exact {hm:.5} measured {h_mean:.5} err {h_err:.5} m (stake 0.05)");
    eprintln!("R2 plateau velocity: exact {um:.5} measured {u_mean:.5} rel err {:.3} % (stake 2 %)", u_rel * 100.0);

    // Position where h falls through `level`, scanning right from the origin; linear interp.
    let cross = |level: f64| -> f64 {
        let start = GRID_N / 2;
        for ix in start..GRID_N - 1 {
            if hs[ix] >= level && hs[ix + 1] < level {
                let f = (hs[ix] - level) / (hs[ix] - hs[ix + 1]);
                return xc(ix) + f * DX_M as f64;
            }
        }
        panic!("no crossing of level {level}");
    };
    let x_shock = cross(0.5 * (hm + hr));
    let x_exact = 500.0 + s * t;
    let cells_off = (x_shock - x_exact).abs() / DX_M as f64;
    eprintln!("R2 shock position: exact {x_exact:.3} measured {x_shock:.3} off {cells_off:.3} cells (stake 2 cells)");
    let x10 = cross(hr + 0.1 * (hm - hr));
    let x90 = cross(hr + 0.9 * (hm - hr));
    eprintln!("R2 (unstaked) shock width 10-90 % = {:.3} cells (exact 1)", (x10 - x90).abs() / DX_M as f64);

    assert!(h_err < 0.05, "plateau depth err {h_err}");
    assert!(u_rel < 0.02, "plateau velocity rel err {u_rel}");
    assert!(cells_off <= 2.0, "shock position off by {cells_off} cells");
}

/// R3. Mass and lake-at-rest.
///
/// Initial state: flat at 500 m, at rest. Run 448 frames. Exact: nothing moves and mass is
/// conserved. Stakes: every cell's h within 1e-3 m of 500; max |hu/h| below 1e-4 m/s;
/// total of h over all cells changes by less than 1e-6 relative.
///
/// The stake and the exact-solution code were committed before the first run.
///
/// READ 2026-11-29: max |h-500| = 0 m, max |u| = 0, relative mass change 0 after 448 frames (7.168 s) (all three stakes held; the result is exact zero, so the test is a necessary check only).
#[test]
fn r3_lake_at_rest_and_mass() {
    let mut w = world(|_| EQ_DEPTH_M as f64);
    let total = |w: &KmWorld| w.h.iter().map(|&v| v as f64).sum::<f64>();
    let m0 = total(&w);
    for _ in 0..448 {
        w.step(0.016);
    }
    let m1 = total(&w);
    let dev = w.h.iter().map(|&v| (v as f64 - 500.0).abs()).fold(0.0, f64::max);
    let vmax = (0..GRID_N * GRID_N)
        .map(|k| (w.hu[k] as f64 / w.h[k] as f64).abs().max((w.hv[k] as f64 / w.h[k] as f64).abs()))
        .fold(0.0, f64::max);
    let rel = (m1 - m0).abs() / m0;
    eprintln!("R3 t = {:.3} s, max |h-500| = {dev:.3e} m (stake 1e-3), max |u| = {vmax:.3e} m/s (stake 1e-4), mass rel change = {rel:.3e} (stake 1e-6)", w.sim_time_s);
    assert!(dev < 1e-3, "R3 depth deviation {dev}");
    assert!(vmax < 1e-4, "R3 velocity {vmax}");
    assert!(rel < 1e-6, "R3 mass change {rel}");
}

//! Head-to-head: the project's certification criterion (energy dropped by the mean-plus-slope
//! projection) against two prior-art adaptive-refinement indicators (gradient/jump, residual),
//! on `KmWorld`, at EQUAL COST.
//!
//! Scenarios, each with `adiabatic_zero_drag = true`, released from rest (hu = hv = 0):
//!   S1  the 1 m standing wave of `coarse_path_tracks_fine_path_on_a_standing_wave`
//!       (h = 500 + 1 cos(pi x / L)), 224 frames.
//!   S2  a Gaussian hump h = 500 + 2 exp(-r^2 / (2 sigma^2)), sigma = 60 m, centred in the basin,
//!       200 frames.
//!   S3  a dam break: h = 502 for x < L/2, 498 beyond (a 4 m step), 120 frames.
//! (Frame counts were reduced from 448/300/200 to 224/200/120 BEFORE any result, to keep the
//! sweep under the time budget; the thresholds were not reduced.)
//!
//! Quantities: (i) E_h = max over cells and sampled frames of |h - h_fine|, the fine reference
//! run alongside; (ii) E_E = |E_wave - E_wave_fine| / E_wave_fine at the last frame.
//! Frames are sampled at frame 1 and every 16th (S1) or 10th (S2, S3) frame.
//!
//! COST = total over all sub-steps of the number of shards stepped FINE (`fine_shard_steps`),
//! reported as a fraction of the fine reference's cost. All three criteria share the world's
//! verification schedule (every 8th step is stepped all-fine), so no criterion can go below
//! that floor; this is the project's schedule, not part of any criterion.
//!
//! Sweeps (12 values each, 0 = never certify an unflat shard, inf = certify everything the
//! guards allow): DroppedEnergy scale on CLOSURE_ENERGY_BUDGET_J_M2; GradientJump threshold in
//! metres; Residual threshold in metres. The guards (Gauss flux, ice, cloud, vapour,
//! temperature) are the world's own and identical for all three.
//!
//! STAKE (written before the run): "at every cost level where all three criteria have a point
//! within 10 % of that cost (interpolating linearly in cost between a criterion's neighbouring
//! points), the DroppedEnergy criterion's error is no worse than 1.1 times the better of the two
//! prior-art criteria, in all three scenarios." Cost levels tested: 0.025 to 1.0 of the fine
//! cost in steps of 0.025. A criterion "has a point within 10 % of C" when some measured cost c
//! satisfies |c - C| <= 0.1 C; its error at C is interpolated between the measured points
//! bracketing C (a level outside the criterion's measured range is skipped). The stake is read
//! on E_h (primary) and on E_E (secondary); it HOLDS for a scenario only if it holds on both.
//! The test fails if it does not hold in all three scenarios.
//!
//! PREDICTION (written before the run). S1 (smooth, long wave): DroppedEnergy wins, because the
//! gradient indicator flags uniformly sloped shards that the mean-plus-slope block represents
//! exactly and so wastes fine shards, and the residual indicator is close behind. S2 (hump):
//! Residual wins narrowly, since it measures the flux mismatch the dynamics actually feel and
//! the hump's error is carried by propagation, which dropped energy (a static, one-time
//! measure of the block's shape) does not see; DroppedEnergy second, GradientJump third.
//! S3 (dam break): GradientJump and Residual are about even and both beat DroppedEnergy near
//! the front, because a bore is a jump and the jump indicator is built for it. I expect the
//! stake to FAIL (most likely in S3, possibly S2) and hold in S1.

use holon_render::km_world::*;

const INF: f64 = f64::INFINITY;
/// CORRECTION 2026-11-29: the grids of run 1 (12 values each, about half a decade apart) were too
/// sparse for the linear interpolation in cost; they are now 0, then three values per decade
/// from `lo` to `hi`, then infinity, identically in form for all three criteria.
fn grid(lo: f64, hi: f64) -> Vec<f64> {
    let mut g = vec![0.0];
    let mut k = 0;
    loop {
        let v = lo * 10f64.powf(k as f64 / 3.0);
        if v > hi * 1.0001 {
            break;
        }
        g.push(v);
        k += 1;
    }
    g.push(INF);
    g
}
fn de_scales() -> Vec<f64> { grid(1e-4, 10.0) }
fn grad_thr() -> Vec<f64> { grid(1e-4, 3.2) }
fn res_thr() -> Vec<f64> { grid(1e-6, 0.32) }

#[derive(Clone, Copy)]
enum Scn {
    S1,
    S2,
    S3,
}

impl Scn {
    fn name(self) -> &'static str {
        match self {
            Scn::S1 => "S1 standing wave 1 m",
            Scn::S2 => "S2 Gaussian hump 2 m, sigma 60 m",
            Scn::S3 => "S3 dam break 4 m",
        }
    }
    fn frames(self) -> usize {
        match self {
            Scn::S1 => 224,
            Scn::S2 => 200,
            Scn::S3 => 120,
        }
    }
    fn every(self) -> usize {
        match self {
            Scn::S1 => 16,
            _ => 10,
        }
    }
}

fn world(s: Scn, coarse: bool) -> KmWorld {
    let mut w = KmWorld::new(300.0);
    w.coarse_enabled = coarse;
    w.adiabatic_zero_drag = true;
    w.hu.fill(0.0);
    w.hv.fill(0.0);
    w.slosh_ax = 0.0;
    w.slosh_az = 0.0;
    let dx = DX_M as f64;
    for iz in 0..GRID_N {
        for ix in 0..GRID_N {
            let v = match s {
                Scn::S1 => {
                    let x = (ix as f32 + 0.5) / GRID_N as f32;
                    EQ_DEPTH_M + 1.0 * (std::f32::consts::PI * x).cos()
                }
                Scn::S2 => {
                    let rx = (ix as f64 + 0.5 - GRID_N as f64 / 2.0) * dx;
                    let rz = (iz as f64 + 0.5 - GRID_N as f64 / 2.0) * dx;
                    let sg = 60.0;
                    EQ_DEPTH_M + (2.0 * (-(rx * rx + rz * rz) / (2.0 * sg * sg)).exp()) as f32
                }
                Scn::S3 => {
                    if ix < GRID_N / 2 {
                        EQ_DEPTH_M + 2.0
                    } else {
                        EQ_DEPTH_M - 2.0
                    }
                }
            };
            w.h[iz * GRID_N + ix] = v;
        }
    }
    w.shard_certified.fill(false);
    w.certified_coarse_shards = 0;
    w.update_telemetry();
    w
}

struct Reference {
    snaps: Vec<(usize, Vec<f32>)>,
    e_last: f64,
    cost: u64,
}

fn run_reference(s: Scn) -> Reference {
    let mut f = world(s, false);
    let mut snaps = Vec::new();
    for frame in 1..=s.frames() {
        f.step(0.016);
        if frame == 1 || frame % s.every() == 0 || frame == s.frames() {
            snaps.push((frame, f.h.clone()));
        }
    }
    Reference { snaps, e_last: f.wave_energy_mj, cost: f.fine_shard_steps }
}

/// One coarse run; returns (cost fraction of the fine reference, E_h in metres, E_E relative).
fn run_point(s: Scn, r: &Reference, crit: CoarseCriterion, thr: f64) -> (f64, f64, f64) {
    let mut c = world(s, true);
    c.coarse_criterion = crit;
    c.coarse_threshold = thr;
    c.coarse_energy_budget_scale = thr;
    let mut eh = 0.0f64;
    let mut si = 0;
    for frame in 1..=s.frames() {
        c.step(0.016);
        if si < r.snaps.len() && r.snaps[si].0 == frame {
            let d = c.h.iter().zip(r.snaps[si].1.iter()).map(|(a, b)| (*a as f64 - *b as f64).abs()).fold(0.0, f64::max);
            eh = eh.max(d);
            si += 1;
        }
    }
    let ee = (c.wave_energy_mj - r.e_last).abs() / r.e_last.max(1e-30);
    (c.fine_shard_steps as f64 / r.cost as f64, eh, ee)
}

/// Linear interpolation of error in cost between the bracketing points; None if outside the range.
fn interp(pts: &[(f64, f64)], c: f64) -> Option<f64> {
    let mut p: Vec<(f64, f64)> = pts.to_vec();
    p.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap().then(a.1.partial_cmp(&b.1).unwrap()));
    // at equal cost, keep the better (lower error) point
    for w in p.windows(2) {
        let ((c0, e0), (c1, e1)) = (w[0], w[1]);
        if c >= c0 && c <= c1 {
            if c1 - c0 < 1e-12 {
                return Some(e0.min(e1));
            }
            return Some(e0 + (e1 - e0) * (c - c0) / (c1 - c0));
        }
    }
    None
}

/// Returns true if the stake holds on this metric (index 1 = E_h, 2 = E_E).
fn stake(curves: &[Vec<(f64, f64, f64)>; 3], metric: usize, label: &str) -> bool {
    let pick = |i: usize| -> Vec<(f64, f64)> { curves[i].iter().map(|p| (p.0, if metric == 1 { p.1 } else { p.2 })).collect() };
    let (de, gr, re) = (pick(0), pick(1), pick(2));
    let near = |pts: &[(f64, f64)], c: f64| pts.iter().any(|p| (p.0 - c).abs() <= 0.1 * c);
    let mut tested = 0;
    let mut bad = Vec::new();
    for i in 1..=40 {
        let c = 0.025 * i as f64;
        if !(near(&de, c) && near(&gr, c) && near(&re, c)) {
            continue;
        }
        let (Some(a), Some(b), Some(d)) = (interp(&de, c), interp(&gr, c), interp(&re, c)) else { continue };
        tested += 1;
        if a > 1.1 * b.min(d) {
            bad.push((c, a, b, d));
        }
    }
    eprintln!("  stake on {label}: {tested} cost levels tested, {} violated", bad.len());
    for (c, a, b, d) in &bad {
        eprintln!("    cost {c:.3}: DroppedEnergy {a:.5} > 1.1 x min(Gradient {b:.5}, Residual {d:.5})");
    }
    tested > 0 && bad.is_empty()
}

#[test]
#[ignore = "a recorded MISS: the stake fails (the dropped-energy rule loses to the residual indicator on two of three scenarios at equal cost); kept failing by design, run by name with --ignored; several minutes"]
fn criterion_head_to_head_at_equal_cost() {
    let mut all_hold = true;
    for s in [Scn::S1, Scn::S2, Scn::S3] {
        let r = run_reference(s);
        eprintln!("\n=== {} ({} frames, fine cost {} shard-steps) ===", s.name(), s.frames(), r.cost);
        let mut curves: [Vec<(f64, f64, f64)>; 3] = [vec![], vec![], vec![]];
        let sets: [(CoarseCriterion, Vec<f64>, &str); 3] = [
            (CoarseCriterion::DroppedEnergy, de_scales(), "DroppedEnergy (scale)"),
            (CoarseCriterion::GradientJump, grad_thr(), "GradientJump (m)"),
            (CoarseCriterion::Residual, res_thr(), "Residual (m)"),
        ];
        for (i, (crit, grid, name)) in sets.iter().enumerate() {
            eprintln!("{name}\n  {:>10} {:>9} {:>11} {:>11}", "threshold", "cost", "E_h (m)", "E_E (rel)");
            for &t in grid.iter() {
                let (cost, eh, ee) = run_point(s, &r, *crit, t);
                eprintln!("  {t:>10.1e} {cost:>9.4} {eh:>11.5} {ee:>11.3e}");
                curves[i].push((cost, eh, ee));
            }
        }
        let a = stake(&curves, 1, "E_h");
        let b = stake(&curves, 2, "E_E");
        eprintln!("  {} stake {}", s.name(), if a && b { "HOLDS" } else { "FAILS" });
        all_hold &= a && b;
    }
    assert!(all_hold, "the stake did not hold in all three scenarios; see the tables above");
}

// READ 2026-11-29 (run 1, opt-level 2, 239 s; 12-value grids as committed in 796a870):
// Verdict by the stake as written: FAILS in S1, S2 and S3 (the test fails). Full output:
//
// === S1 standing wave 1 m (224 frames, fine cost 28672 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-3    1.0000     0.00000     0.000e0
//       1.0e-2    0.7812     0.01382    3.079e-3
//       3.0e-2    0.3555     0.01498    6.564e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       3.0e-1    0.1250     0.02655    6.772e-3
//        1.0e0    0.1250     0.02655    6.772e-3
//        3.0e0    0.1250     0.02655    6.772e-3
//        1.0e1    0.1250     0.02655    6.772e-3
//        1.0e2    0.1250     0.02655    6.772e-3
//        1.0e4    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-4    1.0000     0.00000     0.000e0
//       3.0e-4    1.0000     0.00000     0.000e0
//       1.0e-3    1.0000     0.00000     0.000e0
//       3.0e-3    1.0000     0.00000     0.000e0
//       1.0e-2    0.9704     0.01205    1.730e-4
//       3.0e-2    0.2891     0.02060    5.949e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       3.0e-1    0.1250     0.02655    6.772e-3
//        1.0e0    0.1250     0.02655    6.772e-3
//        3.0e0    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-7    1.0000     0.00000     0.000e0
//       1.0e-6    1.0000     0.00000     0.000e0
//       1.0e-5    1.0000     0.00000     0.000e0
//       1.0e-4    1.0000     0.00000     0.000e0
//       1.0e-3    0.7949     0.01382    2.958e-3
//       3.0e-3    0.1289     0.02655    6.869e-3
//       1.0e-2    0.1250     0.02655    6.772e-3
//       3.0e-2    0.1250     0.02655    6.772e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       3.0e-1    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
//   stake on E_h: 5 cost levels tested, 0 violated
//   stake on E_E: 5 cost levels tested, 3 violated
//     cost 0.925: DroppedEnergy 0.00106 > 1.1 x min(Gradient 0.00056, Residual 0.00108)
//     cost 0.950: DroppedEnergy 0.00070 > 1.1 x min(Gradient 0.00035, Residual 0.00072)
//     cost 0.975: DroppedEnergy 0.00035 > 1.1 x min(Gradient 0.00015, Residual 0.00036)
//   S1 standing wave 1 m stake FAILS
// 
// === S2 Gaussian hump 2 m, sigma 60 m (200 frames, fine cost 25600 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9823     0.00000     0.000e0
//       1.0e-3    0.4378     0.04132    1.897e-3
//       1.0e-2    0.3470     0.11404    2.638e-2
//       3.0e-2    0.2934     0.23358    4.970e-2
//       1.0e-1    0.2891     0.28644    5.789e-2
//       3.0e-1    0.2891     0.28644    5.789e-2
//        1.0e0    0.1797     0.25217    2.118e-1
//        3.0e0    0.1797     0.25217    2.118e-1
//        1.0e1    0.1611     0.22510    2.395e-1
//        1.0e2    0.1250     0.51523    3.313e-1
//        1.0e4    0.1250     0.51523    3.313e-1
//          inf    0.1250     0.51523    3.313e-1
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9889     0.00000     0.000e0
//       1.0e-4    0.7452     0.00021    6.571e-7
//       3.0e-4    0.6763     0.00037    2.093e-6
//       1.0e-3    0.6095     0.00168    7.112e-6
//       3.0e-3    0.5614     0.00504    4.997e-5
//       1.0e-2    0.4936     0.02014    7.011e-4
//       3.0e-2    0.4608     0.14246    3.392e-2
//       1.0e-1    0.3175     0.50812    3.053e-1
//       3.0e-1    0.1633     0.50812    3.366e-1
//        1.0e0    0.1250     0.51523    3.313e-1
//        3.0e0    0.1250     0.51523    3.313e-1
//          inf    0.1250     0.51523    3.313e-1
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9823     0.00000     0.000e0
//       1.0e-7    0.7539     0.00009    2.488e-7
//       1.0e-6    0.7495     0.00009    3.366e-7
//       1.0e-5    0.6905     0.00024    8.138e-7
//       1.0e-4    0.5669     0.00256    1.948e-5
//       1.0e-3    0.4509     0.03149    1.072e-3
//       3.0e-3    0.3875     0.08139    1.054e-2
//       1.0e-2    0.2902     0.26941    5.617e-2
//       3.0e-2    0.1775     0.25217    2.217e-1
//       1.0e-1    0.1250     0.51523    3.313e-1
//       3.0e-1    0.1250     0.51523    3.313e-1
//          inf    0.1250     0.51523    3.313e-1
//   stake on E_h: 10 cost levels tested, 6 violated
//     cost 0.450: DroppedEnergy 0.04040 > 1.1 x min(Gradient 0.16997, Residual 0.03223)
//     cost 0.475: DroppedEnergy 0.03850 > 1.1 x min(Gradient 0.08945, Residual 0.02549)
//     cost 0.900: DroppedEnergy 0.00625 > 1.1 x min(Gradient 0.00008, Residual 0.00003)
//     cost 0.925: DroppedEnergy 0.00435 > 1.1 x min(Gradient 0.00006, Residual 0.00002)
//     cost 0.950: DroppedEnergy 0.00245 > 1.1 x min(Gradient 0.00003, Residual 0.00001)
//     cost 0.975: DroppedEnergy 0.00056 > 1.1 x min(Gradient 0.00001, Residual 0.00000)
//   stake on E_E: 10 cost levels tested, 6 violated
//     cost 0.450: DroppedEnergy 0.00185 > 1.1 x min(Gradient 0.05434, Residual 0.00121)
//     cost 0.475: DroppedEnergy 0.00177 > 1.1 x min(Gradient 0.01953, Residual 0.00085)
//     cost 0.900: DroppedEnergy 0.00029 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.925: DroppedEnergy 0.00020 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.950: DroppedEnergy 0.00011 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.975: DroppedEnergy 0.00003 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//   S2 Gaussian hump 2 m, sigma 60 m stake FAILS
// 
// === S3 dam break 4 m (120 frames, fine cost 15360 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-3    0.4240     0.00723    7.811e-5
//       1.0e-2    0.4094     0.02875    5.200e-5
//       3.0e-2    0.4021     0.05865    1.496e-4
//       1.0e-1    0.3875     0.11505    8.242e-4
//       3.0e-1    0.3729     0.27777    2.266e-3
//        1.0e0    0.3438     0.60165    7.137e-3
//        3.0e0    0.3438     0.60165    7.137e-3
//        1.0e1    0.1250     1.27936    2.510e-2
//        1.0e2    0.1250     1.27936    2.510e-2
//        1.0e4    0.1250     1.27936    2.510e-2
//          inf    0.1250     1.27936    2.510e-2
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-4    0.4604     0.00006    1.136e-6
//       3.0e-4    0.4531     0.00021    3.779e-6
//       1.0e-3    0.4531     0.00021    3.779e-6
//       3.0e-3    0.4458     0.00040    1.054e-5
//       1.0e-2    0.4385     0.00137    3.080e-6
//       3.0e-2    0.4240     0.00723    7.811e-5
//       1.0e-1    0.4094     0.05872    9.940e-5
//       3.0e-1    0.3802     0.31213    4.294e-3
//        1.0e0    0.1615     0.85809    2.588e-2
//        3.0e0    0.1323     1.27997    2.523e-2
//          inf    0.1250     1.27936    2.510e-2
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-7    0.9781     0.00006    3.724e-8
//       1.0e-6    0.9781     0.00006    3.724e-8
//       1.0e-5    0.4531     0.00021    3.779e-6
//       1.0e-4    0.4422     0.00125    3.137e-6
//       1.0e-3    0.4240     0.00723    7.811e-5
//       3.0e-3    0.4094     0.02875    5.200e-5
//       1.0e-2    0.3948     0.11325    2.952e-4
//       3.0e-2    0.3656     0.32507    3.479e-3
//       1.0e-1    0.3365     0.55768    1.181e-2
//       3.0e-1    0.1250     1.27936    2.510e-2
//          inf    0.1250     1.27936    2.510e-2
//   stake on E_h: 10 cost levels tested, 6 violated
//     cost 0.350: DroppedEnergy 0.53225 > 1.1 x min(Gradient 0.38753, Residual 0.44968)
//     cost 0.450: DroppedEnergy 0.00690 > 1.1 x min(Gradient 0.00029, Residual 0.00051)
//     cost 0.900: DroppedEnergy 0.00107 > 1.1 x min(Gradient 0.00006, Residual 0.00008)
//     cost 0.925: DroppedEnergy 0.00075 > 1.1 x min(Gradient 0.00006, Residual 0.00008)
//     cost 0.950: DroppedEnergy 0.00043 > 1.1 x min(Gradient 0.00006, Residual 0.00007)
//     cost 0.975: DroppedEnergy 0.00010 > 1.1 x min(Gradient 0.00006, Residual 0.00006)
//   stake on E_E: 10 cost levels tested, 6 violated
//     cost 0.400: DroppedEnergy 0.00025 > 1.1 x min(Gradient 0.00145, Residual 0.00021)
//     cost 0.450: DroppedEnergy 0.00007 > 1.1 x min(Gradient 0.00001, Residual 0.00000)
//     cost 0.900: DroppedEnergy 0.00001 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.925: DroppedEnergy 0.00001 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.950: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.975: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//   S3 dam break 4 m stake FAILS
//
// Reading of run 1. S1: the three criteria certify the same shards at every cost they share
// (cost 0.125 floor, E_h 0.0266 m); GradientJump alone holds a point at cost 0.97 (E_h 0.0121).
// S2: at the points actually measured near cost 0.44-0.49 the three are within about 2x
// (E_h 0.041 DroppedEnergy at 0.438, 0.031 Residual at 0.451, 0.020 GradientJump at 0.494);
// the large violations are all at cost 0.9-0.975, where DroppedEnergy has no measured point
// between cost 0.438 and 0.982. S3: at cost 0.42-0.45 GradientJump and Residual reach E_h 2e-4
// to 1.4e-3 at 0.439-0.453 against DroppedEnergy's 7e-3 at 0.424, a real difference in favour
// of the prior art, though DroppedEnergy has no point between 0.424 and 0.978 to compare.
// Violations at cost 0.9-0.975 in all three scenarios are, in part, an artefact of the
// DroppedEnergy grid: its error falls from ~0.01-0.04 to 0 between two adjacent grid values
// whose costs are far apart, so linear interpolation in cost overstates its error there. The
// test's grids were too sparse for the procedure; this is a fault of the test, corrected in the
// next commit by refining every criterion's grid alike. The stake, the scenarios and the cost
// definition are not changed.

// READ 2026-11-29 (run 2, after the grid CORRECTION in 016737e, opt-level 2, 310 s):
// The stake FAILS in S1 (E_E only), S2 and S3. Full output:
//
// === S1 standing wave 1 m (224 frames, fine cost 28672 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-4    1.0000     0.00000     0.000e0
//       2.2e-4    1.0000     0.00000     0.000e0
//       4.6e-4    1.0000     0.00000     0.000e0
//       1.0e-3    1.0000     0.00000     0.000e0
//       2.2e-3    0.7812     0.01382    3.079e-3
//       4.6e-3    0.7812     0.01382    3.079e-3
//       1.0e-2    0.7812     0.01382    3.079e-3
//       2.2e-2    0.5625     0.01517    5.516e-3
//       4.6e-2    0.1289     0.02655    6.869e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       2.2e-1    0.1250     0.02655    6.772e-3
//       4.6e-1    0.1250     0.02655    6.772e-3
//        1.0e0    0.1250     0.02655    6.772e-3
//        2.2e0    0.1250     0.02655    6.772e-3
//        4.6e0    0.1250     0.02655    6.772e-3
//        1.0e1    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-4    1.0000     0.00000     0.000e0
//       2.2e-4    1.0000     0.00000     0.000e0
//       4.6e-4    1.0000     0.00000     0.000e0
//       1.0e-3    1.0000     0.00000     0.000e0
//       2.2e-3    1.0000     0.00000     0.000e0
//       4.6e-3    1.0000     0.00000     0.000e0
//       1.0e-2    0.9704     0.01205    1.730e-4
//       2.2e-2    0.3438     0.01926    5.415e-3
//       4.6e-2    0.1250     0.02655    6.772e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       2.2e-1    0.1250     0.02655    6.772e-3
//       4.6e-1    0.1250     0.02655    6.772e-3
//        1.0e0    0.1250     0.02655    6.772e-3
//        2.2e0    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    1.0000     0.00000     0.000e0
//       1.0e-6    1.0000     0.00000     0.000e0
//       2.2e-6    1.0000     0.00000     0.000e0
//       4.6e-6    1.0000     0.00000     0.000e0
//       1.0e-5    1.0000     0.00000     0.000e0
//       2.2e-5    1.0000     0.00000     0.000e0
//       4.6e-5    1.0000     0.00000     0.000e0
//       1.0e-4    1.0000     0.00000     0.000e0
//       2.2e-4    1.0000     0.00000     0.000e0
//       4.6e-4    1.0000     0.00000     0.000e0
//       1.0e-3    0.7949     0.01382    2.958e-3
//       2.2e-3    0.5625     0.01517    5.516e-3
//       4.6e-3    0.1250     0.02655    6.772e-3
//       1.0e-2    0.1250     0.02655    6.772e-3
//       2.2e-2    0.1250     0.02655    6.772e-3
//       4.6e-2    0.1250     0.02655    6.772e-3
//       1.0e-1    0.1250     0.02655    6.772e-3
//       2.2e-1    0.1250     0.02655    6.772e-3
//          inf    0.1250     0.02655    6.772e-3
//   stake on E_h: 5 cost levels tested, 0 violated
//   stake on E_E: 5 cost levels tested, 3 violated
//     cost 0.925: DroppedEnergy 0.00106 > 1.1 x min(Gradient 0.00055, Residual 0.00108)
//     cost 0.950: DroppedEnergy 0.00070 > 1.1 x min(Gradient 0.00034, Residual 0.00072)
//     cost 0.975: DroppedEnergy 0.00035 > 1.1 x min(Gradient 0.00015, Residual 0.00036)
//   S1 standing wave 1 m stake FAILS
// 
// === S2 Gaussian hump 2 m, sigma 60 m (200 frames, fine cost 25600 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9823     0.00000     0.000e0
//       1.0e-4    0.4903     0.01346    2.514e-4
//       2.2e-4    0.4695     0.02264    5.469e-4
//       4.6e-4    0.4509     0.03149    1.072e-3
//       1.0e-3    0.4378     0.04132    1.897e-3
//       2.2e-3    0.4247     0.05334    3.622e-3
//       4.6e-3    0.4050     0.07971    8.617e-3
//       1.0e-2    0.3470     0.11404    2.638e-2
//       2.2e-2    0.2956     0.18213    4.667e-2
//       4.6e-2    0.2902     0.26941    5.617e-2
//       1.0e-1    0.2891     0.28644    5.789e-2
//       2.2e-1    0.2891     0.28644    5.789e-2
//       4.6e-1    0.2891     0.28644    5.789e-2
//        1.0e0    0.1797     0.25217    2.118e-1
//        2.2e0    0.1797     0.25217    2.118e-1
//        4.6e0    0.1797     0.25217    2.118e-1
//        1.0e1    0.1611     0.22510    2.395e-1
//          inf    0.1250     0.51523    3.313e-1
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9889     0.00000     0.000e0
//       1.0e-4    0.7452     0.00021    6.571e-7
//       2.2e-4    0.7025     0.00034    8.616e-7
//       4.6e-4    0.6445     0.00058    1.337e-6
//       1.0e-3    0.6095     0.00168    7.112e-6
//       2.2e-3    0.5748     0.00504    3.644e-5
//       4.6e-3    0.5373     0.01801    1.766e-4
//       1.0e-2    0.4936     0.02014    7.011e-4
//       2.2e-2    0.4531     0.06897    4.419e-3
//       4.6e-2    0.4411     0.14609    9.448e-2
//       1.0e-1    0.3175     0.50812    3.053e-1
//       2.2e-1    0.1939     0.50812    3.389e-1
//       4.6e-1    0.1414     0.50812    3.342e-1
//        1.0e0    0.1250     0.51523    3.313e-1
//        2.2e0    0.1250     0.51523    3.313e-1
//          inf    0.1250     0.51523    3.313e-1
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9823     0.00000     0.000e0
//       1.0e-6    0.7495     0.00009    3.366e-7
//       2.2e-6    0.7462     0.00012    2.380e-7
//       4.6e-6    0.7309     0.00021    4.356e-7
//       1.0e-5    0.6905     0.00024    8.138e-7
//       2.2e-5    0.6577     0.00043    1.455e-6
//       4.6e-5    0.6019     0.00137    4.854e-6
//       1.0e-4    0.5669     0.00256    1.948e-5
//       2.2e-4    0.5231     0.00662    8.337e-5
//       4.6e-4    0.4859     0.01337    2.959e-4
//       1.0e-3    0.4509     0.03149    1.072e-3
//       2.2e-3    0.4083     0.05350    5.034e-3
//       4.6e-3    0.3230     0.11404    2.981e-2
//       1.0e-2    0.2902     0.26941    5.617e-2
//       2.2e-2    0.1797     0.25217    2.118e-1
//       4.6e-2    0.1567     0.22034    2.459e-1
//       1.0e-1    0.1250     0.51523    3.313e-1
//       2.2e-1    0.1250     0.51523    3.313e-1
//          inf    0.1250     0.51523    3.313e-1
//   stake on E_h: 14 cost levels tested, 10 violated
//     cost 0.150: DroppedEnergy 0.31427 > 1.1 x min(Gradient 0.50812, Residual 0.28280)
//     cost 0.325: DroppedEnergy 0.14322 > 1.1 x min(Gradient 0.48615, Residual 0.11260)
//     cost 0.350: DroppedEnergy 0.11229 > 1.1 x min(Gradient 0.41292, Residual 0.09486)
//     cost 0.425: DroppedEnergy 0.05306 > 1.1 x min(Gradient 0.19323, Residual 0.04487)
//     cost 0.500: DroppedEnergy 0.01319 > 1.1 x min(Gradient 0.01983, Residual 0.01082)
//     cost 0.525: DroppedEnergy 0.01251 > 1.1 x min(Gradient 0.01861, Residual 0.00645)
//     cost 0.900: DroppedEnergy 0.00225 > 1.1 x min(Gradient 0.00008, Residual 0.00003)
//     cost 0.925: DroppedEnergy 0.00157 > 1.1 x min(Gradient 0.00006, Residual 0.00002)
//     cost 0.950: DroppedEnergy 0.00088 > 1.1 x min(Gradient 0.00003, Residual 0.00001)
//     cost 0.975: DroppedEnergy 0.00020 > 1.1 x min(Gradient 0.00001, Residual 0.00000)
//   stake on E_E: 14 cost levels tested, 8 violated
//     cost 0.325: DroppedEnergy 0.03508 > 1.1 x min(Gradient 0.29251, Residual 0.02922)
//     cost 0.350: DroppedEnergy 0.02547 > 1.1 x min(Gradient 0.24986, Residual 0.02196)
//     cost 0.500: DroppedEnergy 0.00025 > 1.1 x min(Gradient 0.00062, Residual 0.00022)
//     cost 0.525: DroppedEnergy 0.00023 > 1.1 x min(Gradient 0.00032, Residual 0.00008)
//     cost 0.900: DroppedEnergy 0.00004 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.925: DroppedEnergy 0.00003 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.950: DroppedEnergy 0.00002 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.975: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//   S2 Gaussian hump 2 m, sigma 60 m stake FAILS
// 
// === S3 dam break 4 m (120 frames, fine cost 15360 shard-steps) ===
// DroppedEnergy (scale)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-4    0.4313     0.00394    3.251e-5
//       2.2e-4    0.4313     0.00394    3.251e-5
//       4.6e-4    0.4240     0.00723    7.811e-5
//       1.0e-3    0.4240     0.00723    7.811e-5
//       2.2e-3    0.4167     0.02875    4.759e-5
//       4.6e-3    0.4130     0.02875    5.190e-5
//       1.0e-2    0.4094     0.02875    5.200e-5
//       2.2e-2    0.4021     0.05865    1.496e-4
//       4.6e-2    0.3948     0.11325    2.952e-4
//       1.0e-1    0.3875     0.11505    8.242e-4
//       2.2e-1    0.3802     0.27777    1.477e-3
//       4.6e-1    0.3656     0.32507    3.479e-3
//        1.0e0    0.3438     0.60165    7.137e-3
//        2.2e0    0.3438     0.60165    7.137e-3
//        4.6e0    0.3438     0.60165    7.137e-3
//        1.0e1    0.1250     1.27936    2.510e-2
//          inf    0.1250     1.27936    2.510e-2
// GradientJump (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-4    0.4604     0.00006    1.136e-6
//       2.2e-4    0.4604     0.00006    1.136e-6
//       4.6e-4    0.4531     0.00021    3.779e-6
//       1.0e-3    0.4531     0.00021    3.779e-6
//       2.2e-3    0.4458     0.00040    1.054e-5
//       4.6e-3    0.4385     0.00137    3.080e-6
//       1.0e-2    0.4385     0.00137    3.080e-6
//       2.2e-2    0.4313     0.00394    3.251e-5
//       4.6e-2    0.4240     0.00723    7.811e-5
//       1.0e-1    0.4094     0.05872    9.940e-5
//       2.2e-1    0.3948     0.11520    8.573e-4
//       4.6e-1    0.3292     0.46457    2.542e-2
//        1.0e0    0.1615     0.85809    2.588e-2
//        2.2e0    0.1396     0.95410    2.554e-2
//          inf    0.1250     1.27936    2.510e-2
// Residual (m)
//    threshold      cost     E_h (m)   E_E (rel)
//        0.0e0    0.9781     0.00006    3.724e-8
//       1.0e-6    0.9781     0.00006    3.724e-8
//       2.2e-6    0.9344     0.00003    2.575e-7
//       4.6e-6    0.4604     0.00006    1.136e-6
//       1.0e-5    0.4531     0.00021    3.779e-6
//       2.2e-5    0.4531     0.00021    3.779e-6
//       4.6e-5    0.4458     0.00040    1.054e-5
//       1.0e-4    0.4422     0.00125    3.137e-6
//       2.2e-4    0.4385     0.00137    3.080e-6
//       4.6e-4    0.4313     0.00394    3.251e-5
//       1.0e-3    0.4240     0.00723    7.811e-5
//       2.2e-3    0.4167     0.02875    4.759e-5
//       4.6e-3    0.4094     0.02875    5.200e-5
//       1.0e-2    0.3948     0.11325    2.952e-4
//       2.2e-2    0.3802     0.27777    1.477e-3
//       4.6e-2    0.3438     0.60165    7.137e-3
//       1.0e-1    0.3365     0.55768    1.181e-2
//       2.2e-1    0.1250     1.27936    2.510e-2
//          inf    0.1250     1.27936    2.510e-2
//   stake on E_h: 12 cost levels tested, 9 violated
//     cost 0.325: DroppedEnergy 0.65974 > 1.1 x min(Gradient 0.47435, Residual 0.59678)
//     cost 0.350: DroppedEnergy 0.52263 > 1.1 x min(Gradient 0.35366, Residual 0.54613)
//     cost 0.375: DroppedEnergy 0.29466 > 1.1 x min(Gradient 0.22057, Residual 0.32404)
//     cost 0.450: DroppedEnergy 0.00380 > 1.1 x min(Gradient 0.00029, Residual 0.00029)
//     cost 0.475: DroppedEnergy 0.00363 > 1.1 x min(Gradient 0.00006, Residual 0.00006)
//     cost 0.900: DroppedEnergy 0.00061 > 1.1 x min(Gradient 0.00006, Residual 0.00003)
//     cost 0.925: DroppedEnergy 0.00044 > 1.1 x min(Gradient 0.00006, Residual 0.00003)
//     cost 0.950: DroppedEnergy 0.00026 > 1.1 x min(Gradient 0.00006, Residual 0.00004)
//     cost 0.975: DroppedEnergy 0.00008 > 1.1 x min(Gradient 0.00006, Residual 0.00006)
//   stake on E_E: 12 cost levels tested, 6 violated
//     cost 0.450: DroppedEnergy 0.00003 > 1.1 x min(Gradient 0.00001, Residual 0.00001)
//     cost 0.475: DroppedEnergy 0.00003 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.900: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.925: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.950: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//     cost 0.975: DroppedEnergy 0.00000 > 1.1 x min(Gradient 0.00000, Residual 0.00000)
//   S3 dam break 4 m stake FAILS
//
// Reading of run 2. Per scenario, stake as written: S1 FAILS on E_E only (3 levels at cost
// 0.925-0.975, where DroppedEnergy has no measured point, 0.78 to 1.0; E_h holds, and E_h
// is identical for the three criteria wherever they share a cost). S2 FAILS (E_h 10 of 14
// levels, E_E 8 of 14). S3 FAILS (E_h 9 of 12, E_E 6 of 12). Violations at cost >= 0.9 in all
// scenarios are in the region where DroppedEnergy's grid is still empty (its first nonzero value
// 1e-4 already drops cost from ~0.98 to ~0.49), so those are largely interpolation across a gap.
// Violations at mid cost are measured, not artefacts: S2 cost 0.325-0.525 Residual beats
// DroppedEnergy by 1.2x to 2x on E_h (e.g. 0.0645 vs 0.0525 at cost ~0.41, 0.0065 vs 0.0125 at
// 0.525), GradientJump is worse than both there; S3 cost 0.45-0.475 GradientJump and Residual
// reach E_h 3e-4 to 6e-5 where DroppedEnergy has 3.6e-3 (an order of magnitude or more), the
// same shards being fine at every cost below 0.43 and the prior art then adding the few shards
// that carry the front. Winners: S1 tie; S2 Residual (DroppedEnergy second, GradientJump third at
// low cost, best at 0.6-0.75); S3 GradientJump and Residual about even, DroppedEnergy last.
// Prediction scorecard: S1 predicted DroppedEnergy wins, observed tie; S2 predicted Residual,
// observed Residual; S3 predicted GradientJump about Residual, both above DroppedEnergy,
// observed so; stake predicted to fail, observed to fail.
//
// CORRECTION 2026-11-29: the example numbers in the S2 sentence above were mis-copied. From the
// violation lists: S2 E_h at cost 0.425 is 0.0531 (DroppedEnergy) against 0.0449 (Residual), and
// at cost 0.525 it is 0.0125 against 0.0065. S3 at cost 0.45 and 0.475: DroppedEnergy 0.0038 and
// 0.0036 against 2.9e-4 and 6e-5 for both prior-art criteria.

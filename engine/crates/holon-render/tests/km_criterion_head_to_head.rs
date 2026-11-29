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
const DE_SCALES: [f64; 12] = [0.0, 1e-3, 1e-2, 3e-2, 0.1, 0.3, 1.0, 3.0, 10.0, 100.0, 1e4, INF];
const GRAD_THR: [f64; 12] = [0.0, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 0.1, 0.3, 1.0, 3.0, INF];
const RES_THR: [f64; 12] = [0.0, 1e-7, 1e-6, 1e-5, 1e-4, 1e-3, 3e-3, 1e-2, 3e-2, 0.1, 0.3, INF];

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
fn criterion_head_to_head_at_equal_cost() {
    let mut all_hold = true;
    for s in [Scn::S1, Scn::S2, Scn::S3] {
        let r = run_reference(s);
        eprintln!("\n=== {} ({} frames, fine cost {} shard-steps) ===", s.name(), s.frames(), r.cost);
        let mut curves: [Vec<(f64, f64, f64)>; 3] = [vec![], vec![], vec![]];
        let sets: [(CoarseCriterion, &[f64], &str); 3] = [
            (CoarseCriterion::DroppedEnergy, &DE_SCALES, "DroppedEnergy (scale)"),
            (CoarseCriterion::GradientJump, &GRAD_THR, "GradientJump (m)"),
            (CoarseCriterion::Residual, &RES_THR, "Residual (m)"),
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

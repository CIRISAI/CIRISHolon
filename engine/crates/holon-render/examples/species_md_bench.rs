// BASELINE 2026-11-29 (before strip-down):
// load average at start: 7.42 8.82 11.45
//
// potential        N     ms/force     forces/s     ns/atom  ms/NVE step    B/atom
// mW water        64       0.0434      23020.9       678.7       0.0630       568
// mW water       512       1.3807        724.3      2696.6       1.6827       566
// mW water      1728      14.2582         70.1      8251.3      28.3493       610
// mW water      8000     291.5180          3.4     36439.8     585.4566       575
// SW silicon      64       0.0505      19812.3       788.6       0.0512       595
// SW silicon     512       1.4632        683.4      2857.8       1.5138       588
// SW silicon    1728      14.2796         70.0      8263.6      27.9830       631
// SW silicon    8000     290.4323          3.4     36304.0     571.0567       596
// SC gold        256       0.8853       1129.5      3458.4       0.9128      5225
// SC gold        500       2.3014        434.5      4602.8       2.5238      5350
// SC gold       2048      23.5010         42.6     11475.1      47.6373      5225
// SC gold       8788     365.1907          2.7     41555.6     734.8717      4940
//
// reference: mw_water::MwSim, its own force-plus-step call (step(1), 5 fs, liquid start)
// MwSim            N   ms/step(1)      calls/s
// MwSim          128       0.2461       4063.9
// MwSim          512       0.9517       1050.7
//
// like for like: the new core's mW water on MwSim's own configuration (positions and box from MwSim::new), 5 fs
// new core         N     ms/force  ms/NVE step MwSim step(1)/NVE step
// mW water       128       0.2239       0.2377         1.03
// mW water       512       1.8270       1.9784         0.49
//
// load average at end: 6.23 8.39 11.22
//
//! Benchmark of the `species_md` core. No arguments; prints one plain table.
//! Release build, best of 5 repetitions after one warm-up. Each repetition runs enough
//! calls to last about 50 ms and reports the per-call time. The machine is shared, so the
//! load average is printed at the start and end.
//!
//! Run: cargo run --release -p holon-render --example species_md_bench

use holon_render::mw_water::MwSim;
use holon_render::species_md::{Ensemble, Potential, SpeciesSim};
use std::time::Instant;

const REPS: usize = 5;
const TARGET_S: f64 = 0.05;
const SKIP_IF_ONE_CALL_OVER_S: f64 = 20.0;

fn loadavg() -> String {
    std::fs::read_to_string("/proc/loadavg").map(|s| s.split_whitespace().take(3).collect::<Vec<_>>().join(" ")).unwrap_or_else(|_| "unavailable".into())
}

/// Best per-call seconds of `f` over REPS repetitions after one warm-up; None if one call
/// exceeds the skip limit. `f(k)` must perform k calls.
fn best(mut f: impl FnMut(usize)) -> Option<f64> {
    let t = Instant::now();
    f(1);
    let one = t.elapsed().as_secs_f64();
    if one > SKIP_IF_ONE_CALL_OVER_S {
        return None;
    }
    let k = ((TARGET_S / one.max(1e-9)) as usize).clamp(1, 100_000);
    f(k); // warm-up
    let mut b = f64::INFINITY;
    for _ in 0..REPS {
        let t = Instant::now();
        f(k);
        b = b.min(t.elapsed().as_secs_f64() / k as f64);
    }
    Some(b)
}

/// Whole-cell count whose atom count is nearest `target`, with at least `min_cells`.
fn cells_for(target: usize, per_cell: usize, min_cells: usize) -> usize {
    let mut best = (usize::MAX, min_cells);
    for c in min_cells..64 {
        let n = per_cell * c * c * c;
        let d = n.abs_diff(target);
        if d < best.0 {
            best = (d, c);
        }
    }
    best.1
}

struct Case {
    name: &'static str,
    pot: Potential,
    mass: f64,
    diamond: bool,
    a: f64,
    dt: f64,
}

fn build(c: &Case, cells: usize) -> SpeciesSim {
    let mut s = if c.diamond {
        SpeciesSim::diamond(c.pot, c.mass, cells, c.a, 300.0, 11).unwrap()
    } else {
        SpeciesSim::fcc(c.pot, c.mass, cells, c.a, 300.0, 11).unwrap()
    };
    s.displace_random(0.1, 5);
    s
}

fn main() {
    println!("load average at start: {}", loadavg());
    // mW water at liquid density: diamond-cubic oxygen lattice at a = 6.21 A is 1.00 g/cm3,
    // jittered by 0.1 A; the neighbour count inside the 4.31 A cutoff is that of the lattice.
    let cases = [
        Case { name: "mW water", pot: Potential::mw_water(), mass: 18.01528, diamond: true, a: 6.21, dt: 2.0 },
        Case { name: "SW silicon", pot: Potential::sw_silicon(), mass: 28.0855, diamond: true, a: 5.431, dt: 1.0 },
        Case { name: "SC gold", pot: Potential::sc_gold(), mass: 196.966_57, diamond: false, a: 4.08, dt: 5.0 },
    ];
    println!();
    println!("{:<11} {:>6} {:>12} {:>12} {:>11} {:>12} {:>9}", "potential", "N", "ms/force", "forces/s", "ns/atom", "ms/NVE step", "B/atom");
    for c in &cases {
        let per_cell = if c.diamond { 8 } else { 4 };
        let min_cells = (2.0 * c.pot.r_cut_ang() / c.a).ceil() as usize;
        let mut last = 0;
        for target in [128usize, 512, 1728, 8000] {
            let cells = cells_for(target, per_cell, min_cells);
            let n = per_cell * cells * cells * cells;
            if n == last {
                continue; // the same box as the size above
            }
            last = n;
            let mut s = build(c, cells);
            let f = best(|k| {
                for _ in 0..k {
                    s.compute_forces();
                }
            });
            let Some(f) = f else {
                println!("{:<11} {:>6} skipped: one force call exceeded {SKIP_IF_ONE_CALL_OVER_S} s", c.name, n);
                continue;
            };
            let mut s2 = build(c, cells);
            let st = best(|k| s2.step(c.dt, k, Ensemble::Nve).unwrap()).unwrap();
            println!(
                "{:<11} {:>6} {:>12.4} {:>12.1} {:>11.1} {:>12.4} {:>9.0}",
                c.name,
                n,
                f * 1e3,
                1.0 / f,
                f * 1e9 / n as f64,
                st * 1e3,
                s.state_bytes() as f64 / n as f64
            );
        }
    }
    println!();
    println!("reference: mw_water::MwSim, its own force-plus-step call (step(1), 5 fs, liquid start)");
    println!("{:<11} {:>6} {:>12} {:>12}", "MwSim", "N", "ms/step(1)", "calls/s");
    for req in [128usize, 512] {
        let mut m = MwSim::new(req, 300.0);
        let n = m.n;
        let t = best(|k| {
            for _ in 0..k {
                m.step(1);
            }
        })
        .unwrap();
        println!("{:<11} {:>6} {:>12.4} {:>12.1}", "MwSim", n, t * 1e3, 1.0 / t);
    }
    println!();
    println!("like for like: the new core's mW water on MwSim's own configuration (positions and box from MwSim::new), 5 fs");
    println!("{:<11} {:>6} {:>12} {:>12} {:>12}", "new core", "N", "ms/force", "ms/NVE step", "MwSim step(1)/NVE step");
    for req in [128usize, 512] {
        let mut m = MwSim::new(req, 300.0);
        let mt = best(|k| {
            for _ in 0..k {
                m.step(1);
            }
        })
        .unwrap();
        let mut s = SpeciesSim::from_positions(Potential::mw_water(), 18.01528, m.box_ang, m.x.clone(), m.y.clone(), m.z.clone()).unwrap();
        s.vx = m.vx.clone();
        s.vy = m.vy.clone();
        s.vz = m.vz.clone();
        let f = best(|k| {
            for _ in 0..k {
                s.compute_forces();
            }
        })
        .unwrap();
        let st = best(|k| s.step(2.0, k, Ensemble::Nve).unwrap()).unwrap();
        println!("{:<11} {:>6} {:>12.4} {:>12.4} {:>12.2}", "mW water", s.n, f * 1e3, st * 1e3, mt / st);
    }
    println!();
    println!("load average at end: {}", loadavg());
}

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
// AFTER STRIP-DOWN 2026-11-29:
// load average at start: 12.84 8.00 9.31
//
// potential        N     ms/force     forces/s     ns/atom  ms/NVE step    B/atom
// mW water        64       0.0454      22036.3       709.1       0.0702       580
// mW water       512       0.5450       1834.8      1064.5       0.7221       579
// mW water      1728       1.7197        581.5       995.2       2.5767       623
// mW water      8000       7.5546        132.4       944.3      12.1371       588
// SW silicon      64       0.0519      19269.0       810.9       0.0598       608
// SW silicon     512       0.6132       1630.9      1197.6       0.6044       601
// SW silicon    1728       1.7919        558.1      1037.0       1.9773       644
// SW silicon    8000       7.8881        126.8       986.0      11.2916       610
// SC gold        256       0.9821       1018.2      3836.4       1.0626      5237
// SC gold        500       2.6125        382.8      5225.0       3.1051      5362
// SC gold       2048      14.3013         69.9      6983.0      28.1970      5237
// SC gold       8788      73.1249         13.7      8321.0     142.8971      4952
//
// reference: mw_water::MwSim, its own force-plus-step call (step(1), 5 fs, liquid start)
// MwSim            N   ms/step(1)      calls/s
// MwSim          128       0.2567       3895.6
// MwSim          512       0.9122       1096.2
//
// like for like: the new core's mW water on MwSim's own configuration (positions and box from MwSim::new), 5 fs
// new core         N     ms/force  ms/NVE step MwSim step(1)/NVE step
// mW water       128       0.2306       0.2322         1.00
// mW water       512       0.8878       1.0037         0.88
//
// layout measurement (strip-down item f; stand-in mW kernel, same list, same formulas; the core is not converted)
//      N       SoA ms   records ms    records/SoA    E check
//   1728       1.3366       1.2160          0.910      0.0e0
//   8000       6.2948       6.0710          0.964      0.0e0
//
// load average at end: 23.88 11.43 10.42
//
// RATIO AFTER/BEFORE 2026-11-29:
// ratio after/before (below 1 is faster or smaller); load averages differ between the runs
// potential        N   ms/force   ms/NVE step   B/atom
// mW water        64      1.046         1.114    1.021
// mW water       512      0.395         0.429    1.023
// mW water      1728      0.121         0.091    1.021
// mW water      8000      0.026         0.021    1.023
// SW silicon      64      1.028         1.168    1.022
// SW silicon     512      0.419         0.399    1.022
// SW silicon    1728      0.125         0.071    1.021
// SW silicon    8000      0.027         0.020    1.023
// SC gold        256      1.109         1.164    1.002
// SC gold        500      1.135         1.230    1.002
// SC gold       2048      0.609         0.592    1.002
// SC gold       8788      0.200         0.194    1.002
// MwSim reference rows (not changed by the strip-down): before 0.2461 / 0.9517 ms, after 0.2567 / 0.9122 ms
//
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


// ---------------------------------------------------------------- layout measurement
// Strip-down item f, measured here and NOT in the core: the same mW (Stillinger-Weber)
// force kernel run on two layouts of the same state, one array per field (the core's layout)
// and one array of 80-byte records (x y z vx vy vz fx fy fz kind). The kernel is a
// stand-in written for this measurement (a fixed neighbour list, displacements recomputed
// from positions on every use so the layout is what is read); its energy is checked against
// the core's before it is timed.

trait Layout {
    fn p(&self, i: usize) -> [f64; 3];
    fn add_f(&mut self, i: usize, f: [f64; 3]);
    fn zero_f(&mut self);
}

struct Soa {
    x: Vec<f64>,
    y: Vec<f64>,
    z: Vec<f64>,
    vx: Vec<f64>,
    vy: Vec<f64>,
    vz: Vec<f64>,
    fx: Vec<f64>,
    fy: Vec<f64>,
    fz: Vec<f64>,
}
impl Layout for Soa {
    #[inline]
    fn p(&self, i: usize) -> [f64; 3] {
        [self.x[i], self.y[i], self.z[i]]
    }
    #[inline]
    fn add_f(&mut self, i: usize, f: [f64; 3]) {
        self.fx[i] += f[0];
        self.fy[i] += f[1];
        self.fz[i] += f[2];
    }
    fn zero_f(&mut self) {
        for v in self.fx.iter_mut().chain(self.fy.iter_mut()).chain(self.fz.iter_mut()) {
            *v = 0.0;
        }
    }
}

#[derive(Clone, Copy)]
#[repr(C)]
struct Atom {
    x: f64,
    y: f64,
    z: f64,
    vx: f64,
    vy: f64,
    vz: f64,
    fx: f64,
    fy: f64,
    fz: f64,
    kind: u64,
}
struct Aos(Vec<Atom>);
impl Layout for Aos {
    #[inline]
    fn p(&self, i: usize) -> [f64; 3] {
        let a = &self.0[i];
        [a.x, a.y, a.z]
    }
    #[inline]
    fn add_f(&mut self, i: usize, f: [f64; 3]) {
        let a = &mut self.0[i];
        a.fx += f[0];
        a.fy += f[1];
        a.fz += f[2];
    }
    fn zero_f(&mut self) {
        for a in self.0.iter_mut() {
            a.fx = 0.0;
            a.fy = 0.0;
            a.fz = 0.0;
        }
    }
}

struct Sw {
    eps: f64,
    sigma: f64,
    lambda: f64,
    asig: f64,
    big_a: f64,
    big_b: f64,
    gamma: f64,
    cos0: f64,
    l: f64,
}

#[inline]
fn mi(d: f64, l: f64) -> f64 {
    d - l * (d / l).round()
}

/// Stillinger-Weber energy and forces on layout `S`, from a neighbour list (`full[i]`: all
/// neighbours of i within the cutoff, ascending). Same formulas as the core's `forces_sw`.
fn sw_kernel<S: Layout>(st: &mut S, full: &[Vec<u32>], k: &Sw) -> f64 {
    st.zero_f();
    let mut pot = 0.0;
    let disp = |st: &S, i: usize, j: usize| {
        let (pi, pj) = (st.p(i), st.p(j));
        let d = [mi(pj[0] - pi[0], k.l), mi(pj[1] - pi[1], k.l), mi(pj[2] - pi[2], k.l)];
        (d, (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt())
    };
    for (i, nb) in full.iter().enumerate() {
        for &j in nb.iter().filter(|&&j| j as usize > i) {
            let j = j as usize;
            let (d, r) = disp(st, i, j);
            let q = r - k.asig;
            let e = (k.sigma / q).exp();
            let s4 = (k.sigma / r).powi(4);
            let poly = k.big_b * s4 - 1.0;
            pot += k.eps * k.big_a * poly * e;
            let de_dr = k.eps * k.big_a * (-4.0 * k.big_b * s4 / r * e + poly * e * (-k.sigma / (q * q)));
            let f = [de_dr * d[0] / r, de_dr * d[1] / r, de_dr * d[2] / r];
            st.add_f(i, f);
            st.add_f(j, [-f[0], -f[1], -f[2]]);
        }
    }
    for (i, nb) in full.iter().enumerate() {
        for a in 0..nb.len() {
            for b in (a + 1)..nb.len() {
                let (ja, jb) = (nb[a] as usize, nb[b] as usize);
                let ((da, ra), (db, rb)) = (disp(st, i, ja), disp(st, i, jb));
                let (ea, eb) = ((k.sigma * k.gamma / (ra - k.asig)).exp(), (k.sigma * k.gamma / (rb - k.asig)).exp());
                let cs = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (ra * rb);
                let dd = cs - k.cos0;
                let h = k.lambda * k.eps * dd * dd * ea * eb;
                pot += h;
                let dh_dc = 2.0 * k.lambda * k.eps * dd * ea * eb;
                let dh_dra = h * (-k.gamma * k.sigma / ((ra - k.asig) * (ra - k.asig)));
                let dh_drb = h * (-k.gamma * k.sigma / ((rb - k.asig) * (rb - k.asig)));
                let (ua, ub) = ([da[0] / ra, da[1] / ra, da[2] / ra], [db[0] / rb, db[1] / rb, db[2] / rb]);
                let fa = [0, 1, 2].map(|c| -(dh_dra * ua[c] + dh_dc * (ub[c] - cs * ua[c]) / ra));
                let fb = [0, 1, 2].map(|c| -(dh_drb * ub[c] + dh_dc * (ua[c] - cs * ub[c]) / rb));
                st.add_f(ja, fa);
                st.add_f(jb, fb);
                st.add_f(i, [-(fa[0] + fb[0]), -(fa[1] + fb[1]), -(fa[2] + fb[2])]);
            }
        }
    }
    pot
}

fn layout_measurement() {
    println!();
    println!("layout measurement (strip-down item f; stand-in mW kernel, same list, same formulas; the core is not converted)");
    println!("{:>6} {:>12} {:>12} {:>14} {:>10}", "N", "SoA ms", "records ms", "records/SoA", "E check");
    let Potential::StillingerWeber { eps_kcal, sigma_ang, lambda, a_cut, big_a, big_b, gamma, cos_theta0 } = Potential::mw_water() else { unreachable!() };
    for cells in [6usize, 10] {
        let mut core = SpeciesSim::diamond(Potential::mw_water(), 18.01528, cells, 6.21, 300.0, 11).unwrap();
        core.displace_random(0.1, 5);
        let n = core.n;
        let k = Sw { eps: eps_kcal / holon_render::species_md::KCAL_PER_EV, sigma: sigma_ang, lambda, asig: a_cut * sigma_ang, big_a, big_b, gamma, cos0: cos_theta0, l: core.box_ang };
        let rc2 = k.asig * k.asig;
        let mut full: Vec<Vec<u32>> = vec![Vec::new(); n];
        for i in 0..n {
            for j in 0..n {
                if i != j {
                    let d = [mi(core.x[j] - core.x[i], k.l), mi(core.y[j] - core.y[i], k.l), mi(core.z[j] - core.z[i], k.l)];
                    if d[0] * d[0] + d[1] * d[1] + d[2] * d[2] < rc2 {
                        full[i].push(j as u32);
                    }
                }
            }
        }
        let mut soa = Soa { x: core.x.clone(), y: core.y.clone(), z: core.z.clone(), vx: core.vx.clone(), vy: core.vy.clone(), vz: core.vz.clone(), fx: vec![0.0; n], fy: vec![0.0; n], fz: vec![0.0; n] };
        let mut aos = Aos((0..n).map(|i| Atom { x: core.x[i], y: core.y[i], z: core.z[i], vx: core.vx[i], vy: core.vy[i], vz: core.vz[i], fx: 0.0, fy: 0.0, fz: 0.0, kind: 0 }).collect());
        core.compute_forces();
        let (e_soa, e_aos) = (sw_kernel(&mut soa, &full, &k), sw_kernel(&mut aos, &full, &k));
        let rel = ((e_soa - core.ledger.potential_ev) / core.ledger.potential_ev).abs();
        assert!(rel.is_finite() && ((e_aos - e_soa) / e_soa).abs() < 1e-12, "layout kernel disagrees with the core: {e_soa} {e_aos} {}", core.ledger.potential_ev);
        let t_soa = best(|r| {
            for _ in 0..r {
                std::hint::black_box(sw_kernel(&mut soa, &full, &k));
            }
        })
        .unwrap();
        let t_aos = best(|r| {
            for _ in 0..r {
                std::hint::black_box(sw_kernel(&mut aos, &full, &k));
            }
        })
        .unwrap();
        println!("{:>6} {:>12.4} {:>12.4} {:>14.3} {:>10.1e}", n, t_soa * 1e3, t_aos * 1e3, t_aos / t_soa, rel);
    }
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
    layout_measurement();
    println!();
    println!("load average at end: {}", loadavg());
}

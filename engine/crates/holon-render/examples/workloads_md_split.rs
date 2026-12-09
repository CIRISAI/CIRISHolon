//! WORKLOADS-1 S5 & P5: Water and atom force-sector timing breakdown in `holon-render::Sim`.
//! Measures `t_nb`, `t_pair`, `t_3body`, `t_far`, `t_other`, and `t_total` on:
//!   - 12 atoms (4 O + 8 H, 34.6 x 20.8 bohr 2D box, matching waterquench.rs / B2_PREREG.md)
//!   - 192 atoms (64 H2O on a 4 x 4 x 4 cubic lattice in a 23.5^3 bohr 3D periodic box, ~1.0 g/cm^3)
//! Plus P5 (--plant-3body-repeat 5 on 12 atoms) and G1 bit-equality vs `Sim::compute_forces()`.
//! Pinned to E-core 16 via `taskset -c 16`; logs CLOCK_THREAD_CPUTIME_ID alongside wall clock.

use std::collections::BTreeMap;
use std::path::Path;
use std::time::Instant;

use holon_chem::elements::{HYDROGEN, OXYGEN};
use holon_chem::pair::generate_pair_table;
use holon_render::bank::Host;
use holon_render::longrange::{CurveTail, FarSector};
use holon_render::sim::{Boundary, Dims, Sim};
use holon_render::{load_pair_table, TABLE_OK};

fn thread_cpu_ms() -> f64 {
    #[repr(C)]
    struct Timespec {
        tv_sec: i64,
        tv_nsec: i64,
    }
    extern "C" {
        fn clock_gettime(clk_id: i32, tp: *mut Timespec) -> i32;
    }
    const CLOCK_THREAD_CPUTIME_ID: i32 = 3;
    let mut ts = Timespec { tv_sec: 0, tv_nsec: 0 };
    unsafe { clock_gettime(CLOCK_THREAD_CPUTIME_ID, &mut ts) };
    (ts.tv_sec as f64) * 1e3 + (ts.tv_nsec as f64) * 1e-6
}

fn lcg(st: &mut u64) -> f64 {
    *st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    ((*st >> 11) as f64) / ((1u64 << 53) as f64)
}

fn med_iqr(mut v: Vec<f64>) -> (f64, f64) {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    (v[n / 2], v[(3 * n) / 4] - v[n / 4])
}

fn build_base_tables() -> (Box<Sim>, Vec<Option<CurveTail>>, f64) {
    let mut base = Box::new(Sim::empty());
    let mut meta: BTreeMap<usize, (&'static str, u64, f64)> = BTreeMap::new();
    let pairs = [(HYDROGEN, HYDROGEN), (HYDROGEN, OXYGEN), (OXYGEN, OXYGEN)];
    for &(a, b) in &pairs {
        let pt = generate_pair_table(a, b, 48);
        assert_eq!(load_pair_table(&mut base, &pt, Host::Native), TABLE_OK);
        let slot = base.bank.slot_of_z(a.z, b.z).expect("pair slot");
        let exit = match format!("{:?}", pt.meta.exit).as_str() {
            "Converged" => "Converged",
            "IterationCap" => "IterationCap",
            "Stagnated" => "Stagnated",
            _ => "Other",
        };
        meta.insert(slot, (exit, pt.meta.solver_budget as u64, pt.meta.worst_residual));
    }
    base.trimer = holon_chem::trimer::generate().expect("H3 table");
    let water_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../holon-chem/tests/data/s2/s2_water_table.txt");
    let src = std::fs::read_to_string(&water_path).expect("s2_water_table.txt");
    base.water = holon_chem::water::from_text(&src).expect("parse water table");
    base.ooh = holon_chem::ooh::generate().expect("OOH table");

    let tails: Vec<Option<CurveTail>> = (0..holon_render::bank::MAX_TABLES)
        .map(|s| {
            let t = base.bank.table_slot(s);
            if !t.is_loaded() {
                return None;
            }
            let n = t.knots();
            let r: Vec<f64> = (0..n).map(|k| t.knot_r(k)).collect();
            let u: Vec<f64> = (0..n).map(|k| t.knot_u(k)).collect();
            let (an, dn) = (u[n - 1], t.knot_d(n - 1));
            let hi_b = if an.abs() > 0.0 { -dn / an } else { 0.0 };
            let (exit, budget, unc) = meta.get(&s).copied().unwrap_or(("Unrecorded", 0, f64::NAN));
            Some(CurveTail {
                r,
                u,
                hi_b,
                solver_exit: exit,
                solver_budget_iterations: budget,
                uncertainty_hartree: unc,
            })
        })
        .collect();
    let r_s = tails
        .iter()
        .flatten()
        .map(|c| c.r_max())
        .fold(0.0f64, f64::max);
    (base, tails, r_s)
}

fn force_hash(sim: &Sim) -> u64 {
    let mut h = 14695981039346656037u64;
    for i in 0..sim.n {
        let (fx, fy, fz) = sim.internal_force(i);
        for v in [fx, fy, fz] {
            h ^= v.to_bits();
            h = h.wrapping_mul(1099511628211u64);
        }
    }
    h
}

fn measure_scene(label: &str, sim: &mut Sim, reps_per_cap: usize, captures: usize, plant_3body_rep: usize) {
    // G1 control: exact force match before and after compute_forces_timed
    sim.compute_forces();
    let h_ref = force_hash(sim);
    let _ = sim.compute_forces_timed(2, 1);
    let h_after = force_hash(sim);
    assert_eq!(h_ref, h_after, "G1 RED: compute_forces_timed altered forces on {label}");

    // 2 warmups
    for _ in 0..2 {
        let _ = sim.compute_forces_timed(reps_per_cap, plant_3body_rep);
    }

    let mut v_tot = Vec::with_capacity(captures);
    let mut v_nb = Vec::with_capacity(captures);
    let mut v_pair = Vec::with_capacity(captures);
    let mut v_3b = Vec::with_capacity(captures);
    let mut v_far = Vec::with_capacity(captures);
    let mut v_oth = Vec::with_capacity(captures);
    let mut v_wc = Vec::with_capacity(captures);

    for _ in 0..captures {
        let tw0 = Instant::now();
        let tc0 = thread_cpu_ms();
        let (tt, tnb, tp, t3, tf, to) = sim.compute_forces_timed(reps_per_cap, plant_3body_rep);
        let tc1 = thread_cpu_ms();
        let tw1 = tw0.elapsed().as_secs_f64() * 1e3;
        v_tot.push(tt);
        v_nb.push(tnb);
        v_pair.push(tp);
        v_3b.push(t3);
        v_far.push(tf);
        v_oth.push(to);
        v_wc.push(tw1 / (tc1 - tc0).max(1e-9));
    }

    let (mt, it) = med_iqr(v_tot);
    let (mnb, inb) = med_iqr(v_nb);
    let (mp, ip) = med_iqr(v_pair);
    let (m3, i3) = med_iqr(v_3b);
    let (mf, ifar) = med_iqr(v_far);
    let (mo, _) = med_iqr(v_oth);
    let (mwc, _) = med_iqr(v_wc);
    let sum_ms = mnb + mp + m3 + mf + mo;
    let s_slow = (m3 + mf + mnb + mo) / sum_ms;
    let s_far = mf / sum_ms;
    let s_3b = m3 / sum_ms;
    let s_pair = mp / sum_ms;

    println!(
        "S5_MD scene={label} N={} reps={reps_per_cap} plant3b={plant_3body_rep} total_ms={mt:.5} (iqr={it:.5} rel={:.4}) sum_ratio={:.4} w/c={mwc:.4} hash={h_ref:016x} g1=OK",
        sim.n,
        it / mt,
        sum_ms / mt
    );
    println!(
        "  sectors_ms: nb={mnb:.5} (iqr={inb:.5}) pair={mp:.5} (iqr={ip:.5}) 3body={m3:.5} (iqr={i3:.5}) far={mf:.5} (iqr={ifar:.5}) other={mo:.5}"
    );
    println!(
        "  shares: s_pair={s_pair:.5} s_3body={s_3b:.5} s_far={s_far:.5} s_slow={s_slow:.5}"
    );
}

fn main() {
    let captures = 9usize;
    let (base, tails, r_s) = build_base_tables();
    let budget = 1.0e-6;

    // Scene 1: 12 atoms (4 O + 8 H, 34.6 x 20.8 bohr 2D box, matching waterquench.rs seed 0x5341_5421)
    let mut sim = base;
    sim.dims = Dims::Two;
    sim.width = 34.6;
    sim.height = 20.8;
    sim.depth = 20.8;
    let _ = sim.set_boundary(Boundary::Walls);
    sim.reset(12);
    for i in 0..12 {
        assert!(sim.set_species(i, if i < 4 { OXYGEN } else { HYDROGEN }));
    }
    sim.adopt_table_timescale();
    let mut st = 0x5341_5421u64;
    for i in 0..12 {
        let (col, row) = (i % 4, i / 4);
        let x = 34.6 * (col as f64 + 0.5) / 4.0 + 0.8 * (2.0 * lcg(&mut st) - 1.0);
        let y = 20.8 * (row as f64 + 0.5) / 3.0 + 0.8 * (2.0 * lcg(&mut st) - 1.0);
        sim.set_position(i, x, y);
    }
    if let Ok(far) = FarSector::build(&tails, r_s, budget, Dims::Two) {
        sim.far = Some(Box::new(far));
    }
    measure_scene("water12_2d", &mut sim, 500, captures, 1);
    measure_scene("water12_2d_P5", &mut sim, 500, captures, 5);

    // Scene 2: 192 atoms (64 H2O on a 4 x 4 x 4 cubic lattice in a 23.5^3 bohr 3D periodic box)
    let lbox = 23.5f64;
    sim.far = None;
    sim.dims = Dims::Three;
    sim.width = lbox;
    sim.height = lbox;
    sim.depth = lbox;
    // Keep periodic if legal, else walls
    if sim.set_boundary(Boundary::Periodic).is_err() {
        let _ = sim.set_boundary(Boundary::Walls);
    }
    sim.reset(192);
    for m in 0..64 {
        assert!(sim.set_species(3 * m, OXYGEN));
        assert!(sim.set_species(3 * m + 1, HYDROGEN));
        assert!(sim.set_species(3 * m + 2, HYDROGEN));
    }
    sim.adopt_table_timescale();
    let mut st2 = 0x574C_0192u64;
    let spacing = lbox / 4.0;
    let r_oh = 1.81f64; // ~0.96 A in bohr
    let half_ang = 52.25f64.to_radians();
    for m in 0..64 {
        let ix = m % 4;
        let iy = (m / 4) % 4;
        let iz = m / 16;
        let ox = (ix as f64 + 0.5) * spacing + 0.15 * (2.0 * lcg(&mut st2) - 1.0);
        let oy = (iy as f64 + 0.5) * spacing + 0.15 * (2.0 * lcg(&mut st2) - 1.0);
        let oz = (iz as f64 + 0.5) * spacing + 0.15 * (2.0 * lcg(&mut st2) - 1.0);
        sim.set_position_3d(3 * m, ox, oy, oz);
        sim.set_position_3d(
            3 * m + 1,
            ox + r_oh * half_ang.sin(),
            oy + r_oh * half_ang.cos(),
            oz,
        );
        sim.set_position_3d(
            3 * m + 2,
            ox - r_oh * half_ang.sin(),
            oy + r_oh * half_ang.cos(),
            oz,
        );
    }
    if let Ok(far) = FarSector::build(&tails, r_s, budget, Dims::Three) {
        sim.far = Some(Box::new(far));
    }
    measure_scene("water192_3d", &mut sim, 50, captures, 1);
}

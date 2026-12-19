//! CARRIED-FRONT-1 data generator: mW water at CONSTANT ENERGY, with the conserved fields of
//! each slab cell written every `stride` steps, plus candidate "ice" columns.
//!
//! Run (release): carried_front --arm liquid|grow|melt --lat 6 --zcells 16 --seed 1
//!     --t0 250 --samples 2000 --stride 100 --dt 2 --nvt-steps 5000 --rb 3.5 --out FILE
//!
//! ARMS
//!  liquid: diamond lattice at lattice constant `a` (6.21 A = 1.00 g/cm3, the bench's liquid
//!          density), melted by NVT at `tmelt` (700 K: 400 K did not melt the lattice in 6 ps), brought to `t0` by NVT, then NVE.
//!  ice: the diamond lattice at `t0`, NVT, then NVE (the pure-ice reference for the pilot).
//!  grow, melt: `SpeciesSim::slab` (lower half crystal at `t0`, upper half melted at `tmelt` K,
//!          released), NVT at `t0` for `nvt-steps`, then NVE. Two interfaces (z = L/2, z = 0),
//!          the front normal is z. "grow" uses t0 below coexistence (274.6 K), "melt" above.
//!          The thermostat is OFF during sampling: every sampled row is a constant-energy row.
//!
//! OUTPUT (plain text). Line 1: `# {json meta}`. Then per sample two lines:
//!   `G sample step t_fs E_core_eV E_cells_eV T_K P_atm ice_core`
//!   `S sample` followed by, for each cell c = 0..zcells: count px py pz E_eV q4 f4
//!   count: molecules whose wrapped z lies in the cell; p: sum of m v (amu A/fs);
//!   E: sum over molecules of kinetic energy + the molecule's SHARE of potential energy, in
//!   eV, each pair energy split equally between its 2 members and each triple energy equally
//!   between its 3 members; q4: the cell's mean tetrahedral order parameter of its molecules
//!   (4 nearest neighbours, Errington-Debenedetti: 1 - 3/8 sum (cos psi + 1/3)^2);
//!   f4: the fraction of the cell's molecules having exactly 4 neighbours within `rb`.
//!   Both q4 and f4 are threshold-free; NaN is never written (a cell with no molecule, or a
//!   non-finite number, ends the run with a refusal).
//!   `G` carries the total two ways: E_core = ledger kinetic + potential from the core;
//!   E_cells = the sum of the cell energies from this file's own per-molecule bookkeeping.
use holon_render::species_md::{Ensemble, Lattice, Potential, SpeciesSim, KB_EV, KCAL_PER_EV};
use std::io::Write;

const MASS: f64 = 18.01528;

struct Args {
    arm: String,
    lat: usize,
    zcells: usize,
    seed: u64,
    t0: f64,
    samples: usize,
    stride: usize,
    dt: f64,
    nvt_steps: usize,
    tmelt: f64,
    rb: f64,
    a: f64,
    out: String,
}

fn parse() -> Args {
    let mut a = Args { arm: "liquid".into(), lat: 4, zcells: 8, seed: 1, t0: 300.0, samples: 2000, stride: 100, dt: 2.0, nvt_steps: 5000, tmelt: 700.0, rb: 3.5, a: 6.21, out: "out.txt".into() };
    let v: Vec<String> = std::env::args().skip(1).collect();
    let mut i = 0;
    while i < v.len() {
        let k = v[i].as_str();
        let val = v.get(i + 1).cloned().unwrap_or_default();
        match k {
            "--arm" => a.arm = val,
            "--lat" => a.lat = val.parse().unwrap(),
            "--zcells" => a.zcells = val.parse().unwrap(),
            "--seed" => a.seed = val.parse().unwrap(),
            "--t0" => a.t0 = val.parse().unwrap(),
            "--samples" => a.samples = val.parse().unwrap(),
            "--stride" => a.stride = val.parse().unwrap(),
            "--dt" => a.dt = val.parse().unwrap(),
            "--nvt-steps" => a.nvt_steps = val.parse().unwrap(),
            "--tmelt" => a.tmelt = val.parse().unwrap(),
            "--rb" => a.rb = val.parse().unwrap(),
            "--a" => a.a = val.parse().unwrap(),
            "--out" => a.out = val,
            _ => panic!("unknown argument {k}"),
        }
        i += 2;
    }
    a
}

#[inline]
fn mi(d: f64, l: f64) -> f64 {
    d - l * (d / l).round()
}

/// Per-molecule potential-energy shares (eV), and per-molecule q4 and 4-coordination flag.
struct Shares {
    e_pot: Vec<f64>,
    q4: Vec<f64>,
    four: Vec<f64>,
}

fn per_molecule(s: &SpeciesSim, rb: f64) -> Shares {
    let Potential::StillingerWeber { eps_kcal, sigma_ang: sigma, lambda, a_cut, big_a, big_b, gamma, cos_theta0: cos0 } = s.pot else { panic!("mW only") };
    let eps = eps_kcal / KCAL_PER_EV;
    let asig = a_cut * sigma;
    let (n, l) = (s.n, s.box_ang);
    let mut nb: Vec<Vec<(usize, [f64; 3], f64)>> = vec![Vec::new(); n];
    let mut all: Vec<Vec<(f64, [f64; 3])>> = vec![Vec::new(); n]; // within 6 A, for q4 and rb
    let mut e = vec![0.0; n];
    for i in 0..n {
        for j in (i + 1)..n {
            let d = [mi(s.x[j] - s.x[i], l), mi(s.y[j] - s.y[i], l), mi(s.z[j] - s.z[i], l)];
            let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
            if r2 < 36.0 {
                let r = r2.sqrt();
                all[i].push((r, d));
                all[j].push((r, [-d[0], -d[1], -d[2]]));
                if r < asig {
                    nb[i].push((j, d, r));
                    nb[j].push((i, [-d[0], -d[1], -d[2]], r));
                    let q = r - asig;
                    let poly = big_b * (sigma / r).powi(4) - 1.0;
                    let ep = eps * big_a * poly * (sigma / q).exp();
                    e[i] += 0.5 * ep;
                    e[j] += 0.5 * ep;
                }
            }
        }
    }
    for i in 0..n {
        let v = &nb[i];
        for a in 0..v.len() {
            for b in (a + 1)..v.len() {
                let (ja, da, ra) = v[a];
                let (jb, db, rb_) = v[b];
                let ea = (sigma * gamma / (ra - asig)).exp();
                let eb = (sigma * gamma / (rb_ - asig)).exp();
                let cs = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (ra * rb_);
                let dd = cs - cos0;
                let h = lambda * eps * dd * dd * ea * eb;
                e[i] += h / 3.0;
                e[ja] += h / 3.0;
                e[jb] += h / 3.0;
            }
        }
    }
    let mut q4 = vec![0.0; n];
    let mut four = vec![0.0; n];
    for i in 0..n {
        let v = &mut all[i];
        v.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
        assert!(v.len() >= 4, "a molecule with fewer than 4 neighbours inside 6 A");
        let mut sum = 0.0;
        for a in 0..4 {
            for b in (a + 1)..4 {
                let (ra, da) = v[a];
                let (rb2, db) = v[b];
                let c = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (ra * rb2);
                sum += (c + 1.0 / 3.0) * (c + 1.0 / 3.0);
            }
        }
        q4[i] = 1.0 - 3.0 / 8.0 * sum;
        let cn = v.iter().filter(|x| x.0 < rb).count();
        four[i] = if cn == 4 { 1.0 } else { 0.0 };
    }
    Shares { e_pot: e, q4, four }
}

fn main() {
    let a = parse();
    let t_start = std::time::Instant::now();
    let pot = Potential::mw_water();
    let nve = Ensemble::Nve;
    let nvt = |t: f64| Ensemble::Nvt { target_k: t, tau_fs: 200.0 };
    let mut s = match a.arm.as_str() {
        "liquid" => {
            let mut s = SpeciesSim::diamond(pot, MASS, a.lat, a.a, a.tmelt, a.seed).unwrap();
            s.step(a.dt, 4000, nvt(a.tmelt)).unwrap();
            s.step(a.dt, a.nvt_steps, nvt(a.t0)).unwrap();
            s
        }
        "ice" => {
            let mut s = SpeciesSim::diamond(pot, MASS, a.lat, a.a, a.t0, a.seed).unwrap();
            s.step(a.dt, a.nvt_steps, nvt(a.t0)).unwrap();
            s
        }
        "grow" | "melt" => {
            let mut s = SpeciesSim::slab(pot, MASS, Lattice::Diamond, a.lat, a.a, a.t0, a.tmelt, a.dt, 4000, a.seed).unwrap();
            s.step(a.dt, a.nvt_steps, nvt(a.t0)).unwrap();
            s
        }
        other => panic!("arm {other}"),
    };
    s.try_compute_forces().unwrap();
    let l = s.box_ang;
    let nz = a.zcells;
    let e0 = s.total_energy_ev();
    let meta = format!(
        "{{\"arm\":\"{}\",\"n\":{},\"box_ang\":{:.6},\"lat\":{},\"a_ang\":{},\"zcells\":{},\"cell_thickness_ang\":{:.5},\"mol_per_cell_mean\":{:.2},\"seed\":{},\"t0\":{},\"dt_fs\":{},\"stride\":{},\"sample_interval_fs\":{},\"samples\":{},\"nvt_steps\":{},\"rb_ang\":{},\"rb_core_first_min_ang\":{:.4},\"E0_ev\":{:.9},\"T_nve_start_K\":{:.3},\"P_nve_start_atm\":{:.2}}}",
        a.arm, s.n, l, a.lat, a.a, nz, l / nz as f64, s.n as f64 / nz as f64, a.seed, a.t0, a.dt, a.stride, a.dt * a.stride as f64, a.samples, a.nvt_steps, a.rb, s.first_minimum_bond_cutoff(), e0, s.kinetic_temp_k(), s.pressure_atm()
    );
    let mut f = std::io::BufWriter::new(std::fs::File::create(&a.out).unwrap());
    writeln!(f, "# {meta}").unwrap();
    let mut max_drift = 0.0f64;
    let mut max_sum_err = 0.0f64;
    for k in 0..a.samples {
        if k > 0 {
            s.step(a.dt, a.stride, nve).unwrap();
        }
        s.try_compute_forces().unwrap();
        let sh = per_molecule(&s, a.rb);
        let mut cnt = vec![0usize; nz];
        let mut p = vec![[0.0f64; 3]; nz];
        let mut en = vec![0.0f64; nz];
        let mut q = vec![0.0f64; nz];
        let mut f4 = vec![0.0f64; nz];
        let m_ev = MASS * holon_render::species_md::AMU_A2_FS2_EV;
        let mut ice_core = 0.0;
        for i in 0..s.n {
            let c = (((s.z[i].rem_euclid(l)) / l * nz as f64) as usize).min(nz - 1);
            cnt[c] += 1;
            p[c][0] += MASS * s.vx[i];
            p[c][1] += MASS * s.vy[i];
            p[c][2] += MASS * s.vz[i];
            en[c] += 0.5 * m_ev * (s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i] + s.vz[i] * s.vz[i]) + sh.e_pot[i];
            q[c] += sh.q4[i];
            f4[c] += sh.four[i];
            ice_core += sh.four[i];
        }
        let e_core = s.ledger.kinetic_ev + s.ledger.potential_ev;
        let e_cells: f64 = en.iter().sum();
        let drift = (e_core - e0).abs() / e0.abs();
        max_drift = max_drift.max(drift);
        max_sum_err = max_sum_err.max((e_cells - e_core).abs() / e_core.abs());
        writeln!(f, "G {} {} {:.1} {:.9} {:.9} {:.3} {:.2} {:.5}", k, k * a.stride, k as f64 * a.stride as f64 * a.dt, e_core, e_cells, s.kinetic_temp_k(), s.pressure_atm(), ice_core / s.n as f64).unwrap();
        let mut line = format!("S {k}");
        for c in 0..nz {
            assert!(cnt[c] > 0, "REFUSED: empty cell {c}");
            let (n, e) = (cnt[c] as f64, en[c]);
            let vals = [n, p[c][0], p[c][1], p[c][2], e, q[c] / n, f4[c] / n];
            for v in vals {
                assert!(v.is_finite(), "REFUSED: non-finite value");
            }
            line += &format!(" {} {:.9e} {:.9e} {:.9e} {:.9} {:.6} {:.6}", cnt[c], vals[1], vals[2], vals[3], e, vals[5], vals[6]);
        }
        writeln!(f, "{line}").unwrap();
    }
    f.flush().unwrap();
    let _ = KB_EV;
    eprintln!(
        "carried_front arm={} seed={} N={} samples={} max |E-E0|/|E0| over NVE = {:.3e}; max |sum(cell E)-E_core|/|E| = {:.3e}; wall {:.1} s",
        a.arm, a.seed, s.n, a.samples, max_drift, max_sum_err, t_start.elapsed().as_secs_f64()
    );
    // the last line of the file records the same two numbers for the analysis to read
    let mut f = std::fs::OpenOptions::new().append(true).open(&a.out).unwrap();
    writeln!(f, "# DONE max_drift_rel={:.6e} max_cellsum_err_rel={:.6e}", max_drift, max_sum_err).unwrap();
}

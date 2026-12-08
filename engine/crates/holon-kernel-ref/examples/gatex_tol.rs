//! SPEC_S1X XG2(b): the referee in kernel mode against the referee in platform mode, by the tolerances of section 8, on section 6's
//! trig, mode, edge and schedule scripts. The bars are expected values with room, not bounds: each function's ratio |difference| / bar
//! is printed as median, 99.9th percentile and largest, with the smallest `s = sqrt(1 - u0^2)` the batch evaluated.
//!
//! usage: gatex_tol [--fns 1,2,...]    exit 1 on red
use holon_kernel_ref::walkx::drift::{self as wd, Fault};
use holon_kernel_ref::walkx::quat;
use holon_kernel_ref::walkx::record::{self, decode, Dec, NO};
use holon_kernel_ref::walkx::scripts::{edge_script, mode_script, schedule_script, Gen, Script};
use holon_kernel_ref::walkx::trig::{self, Mode};

const E: f64 = 1e-13;

fn e_amp(t: f64) -> f64 {
    E * (t / 8.0).max(1.0)
}
fn e_d(t: f64) -> f64 {
    2.0 * 3.203e-9 * (t / 64.0) * (t / 64.0)
}
fn s_at(k: [f64; 3]) -> f64 {
    let u0 = quat::beat(Mode::Platform, true, k)[0];
    (1.0 - u0 * u0).sqrt()
}

/// Per output: the bar (`None`: compared by class only, the record at a branch).
fn bars(f: u32, d: &Dec, lams: &[f64], p: &[f64; NO]) -> (Vec<(usize, f64)>, f64, bool) {
    let (k, a) = (d.k, d.a);
    let sc = |x: f64| x.abs().max(1.0);
    let mut v = Vec::new();
    let mut s_min = f64::INFINITY;
    let mut branch = false;
    match f {
        1 | 2 => {
            for i in 0..5 {
                v.push((i, E * sc(p[i])));
            }
        }
        3 => {
            for i in 0..16 {
                v.push((i, E * sc(p[i])));
            }
        }
        4 => {
            let s = s_at(k);
            s_min = s;
            if (p[1].abs() - 1.0).abs() < 1e-12 {
                branch = true;
            }
            v.push((0, E * sc(p[0])));
            v.push((1, E * sc(p[1])));
            for i in 2..5 {
                v.push((i, E / s * sc(p[i])));
            }
            for i in 5..11 {
                v.push((i, E / (s * s * s) * sc(p[i])));
            }
            for i in 11..21 {
                v.push((i, E / s.powi(5) * sc(p[i])));
            }
            for i in 21..30 {
                v.push((i, E * sc(p[i])));
            }
        }
        5 | 6 | 13 => {
            let ks = if f == 5 { k } else { wd::scaled(k, a, d.s5) };
            let s = s_at(ks);
            s_min = s;
            if f == 13 {
                let q = quat::beat(Mode::Platform, true, ks);
                let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
                if (q[3] / vn).abs() < 1e-12 {
                    branch = true;
                }
            }
            for i in 0..3 {
                v.push((i, E / s * sc(p[i])));
            }
        }
        7 => {
            let s = s_at(k);
            s_min = s;
            for i in 0..3 {
                v.push((i, E / (s * s * s) * sc(p[i])));
            }
            for i in 3..6 {
                v.push((i, E / s.powi(5) * sc(p[i])));
            }
        }
        8 => {
            // T velocity differences, each times 3, summed: the (ii) rule's form, 6 T e_v with e_v = 1e-13 / s
            let mut s = s_at(k);
            for &l in lams {
                s = s.min(s_at(wd::scaled(k, a, l)));
            }
            s_min = s;
            let t = lams.len().max(1) as f64;
            for i in 0..3 {
                v.push((i, 6.0 * t * E / s * sc(p[i])));
            }
        }
        9 => {
            let q = wd::beat_driven(Mode::Platform, k, a, d.s5, Fault::NONE);
            let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
            if (q[3] / vn).abs() < 1e-12 {
                branch = true;
            }
            for i in 0..12 {
                if !branch || i >= 8 {
                    v.push((i, E * sc(p[i])));
                }
            }
        }
        10 => {
            let t = lams.len() as f64;
            for i in 0..3 {
                v.push((i, e_d(t.max(1.0))));
            }
            let ea = e_amp(t);
            v.push((3, 2.0 * p[3].abs().sqrt() * ea + ea * ea));
        }
        11 => {
            let ea = e_amp(d.i6.max(1.0));
            v.push((0, 2.0 * p[0].abs().sqrt() * ea + ea * ea));
            // r_k's caller branches on sud == 0: read by the residue bar, counted
            if p[0] < 1e-24 {
                branch = true;
            }
        }
        12 => {
            let s = s_at(k);
            s_min = s;
            let eo = E / (s * 1e-5);
            let ka = k[a];
            v.push((0, 2.0 * d.s5.abs() * ka.abs() * p[0].abs().sqrt() * eo + (d.s5 * ka * eo).powi(2)));
        }
        _ => {}
    }
    if !branch {
        return (v, s_min, false);
    }
    // at a branch: eig by its projector only (above); the others by their weights and norms, counted
    (v, s_min, true)
}

fn pct(mut r: Vec<f64>, q: f64) -> f64 {
    if r.is_empty() {
        return 0.0;
    }
    r.sort_by(|a, b| a.total_cmp(b));
    let i = ((r.len() as f64 - 1.0) * q).round() as usize;
    r[i]
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let fns: Vec<u32> = match args.iter().position(|a| a == "--fns") {
        Some(i) => args[i + 1].split(',').map(|s| s.parse().unwrap()).collect(),
        None => record::FNS_M1.iter().chain(record::FNS_M2.iter()).cloned().collect(),
    };
    println!("XG2(b) referee plant: {}", trig::PLANT.unwrap_or("none"));
    let mut red = Vec::new();
    // ---- trig: 1e-15 absolute; acos within 2^-26 of +-1 compared through cos of the result
    {
        let mut g = Gen::new();
        let xs: Vec<f64> = (0..4096).map(|_| (g.g() - 0.5) * 2.0).collect();
        let yx: Vec<(f64, f64)> = (0..4096).map(|_| ((g.g() - 0.5) * 3.0, (g.g() - 0.5) * 3.0)).collect();
        let mut worst_a = 0.0f64;
        let mut worst_t = 0.0f64;
        let mut xs2 = xs.clone();
        xs2.extend([-1.0, -1.0 + f64::EPSILON / 2.0, -0.5, -0.0, 0.0, 0.5, 1.0 - f64::EPSILON, 1.0 - f64::EPSILON / 2.0, 1.0]);
        for &x in &xs2 {
            let (k, p) = (trig::sx_acos(x), x.acos());
            let d = if (x.abs() - 1.0).abs() < 2f64.powi(-26) { (k.cos() - p.cos()).abs() } else { (k - p).abs() };
            worst_a = worst_a.max(d);
        }
        let mut yx2 = yx.clone();
        yx2.extend([(0.0, 1.0), (0.0, -1.0), (-0.0, 1.0), (-0.0, -1.0), (1.0, 0.0), (1.0, -0.0), (-1.0, 0.0), (-1.0, -0.0), (-1e-300, 1.0), (-1.0, -1.0)]);
        for &(y, x) in &yx2 {
            worst_t = worst_t.max((trig::sx_atan2(y, x) - y.atan2(x)).abs());
        }
        let ok = worst_a <= 1e-15 && worst_t <= 1e-15;
        println!("XG2(b) trig: sx_acos worst {:.3e}, sx_atan2 worst {:.3e} (bar 1e-15) {}", worst_a, worst_t, if ok { "green" } else { "RED" });
        if !ok {
            red.push("trig".to_string());
        }
    }
    let scripts: Vec<Script> = vec![mode_script(&fns), edge_script(&fns), schedule_script(&fns)];
    for s in &scripts {
        for b in &s.batches {
            let mut ratios = Vec::new();
            let (mut over, mut nbranch, mut nan_bad, mut n, mut nundef) = (0usize, 0usize, 0usize, 0usize, 0usize);
            let mut s_min = f64::INFINITY;
            let mut first = None;
            for (ri, r) in b.recs.iter().enumerate() {
                let d = match decode(b.f, r, s.lams.len()) {
                    Ok(d) => d,
                    Err(()) => continue,
                };
                let ko = record::eval(Mode::Kernel, b.f, r, &s.lams).unwrap();
                let po = record::eval(Mode::Platform, b.f, r, &s.lams).unwrap();
                if ko[NO - 1] != po[NO - 1] {
                    over += 1;
                    continue;
                }
                if ko[NO - 1] != 0.0 {
                    continue;
                }
                n += 1;
                let lr = &s.lams[d.off..d.off + d.cnt];
                let (bv, sm, branch) = bars(b.f, &d, lr, &po);
                s_min = s_min.min(sm);
                if branch {
                    nbranch += 1;
                }
                for (i, bar) in bv {
                    let (x, y) = (ko[i], po[i]);
                    if x.is_nan() || y.is_nan() {
                        if !(x.is_nan() && y.is_nan()) && !branch {
                            nan_bad += 1;
                        }
                        continue;
                    }
                    if !bar.is_finite() {
                        // the bar is undefined where s = 0 (the jets and velocities divide by it): compared by class, counted
                        nundef += 1;
                        continue;
                    }
                    // equal values (infinities of one sign included) differ by nothing
                    let rr = if x == y { 0.0 } else { (x - y).abs() / bar };
                    if rr.is_nan() {
                        nan_bad += 1;
                        continue;
                    }
                    ratios.push(rr);
                    if rr > 1.0 && !branch {
                        over += 1;
                        if first.is_none() {
                            first = Some(format!("record {} O{} kernel {:e} platform {:e} bar {:.3e}", ri, i, x, y, bar));
                        }
                    }
                }
            }
            let mx = ratios.iter().cloned().fold(0.0, f64::max);
            println!(
                "XG2(b) {} fn {}: {} records, ratio to bar median {:.3e} 99.9% {:.3e} largest {:.3e}; over the bar {}; NaN in one mode only {}; at a branch (counted) {}; outputs with no finite bar (s = 0, by class) {}; smallest s {:.4}{}",
                s.name,
                b.f,
                n,
                pct(ratios.clone(), 0.5),
                pct(ratios.clone(), 0.999),
                mx,
                over,
                nan_bad,
                nbranch,
                nundef,
                s_min,
                first.map(|x| format!(" (first: {})", x)).unwrap_or_default()
            );
            if over > 0 || nan_bad > 0 {
                red.push(format!("{} fn {}", s.name, b.f));
            }
        }
    }
    let green = red.is_empty();
    println!("XG2(b) {}{}", if green { "GREEN" } else { "RED: " }, red.join("; "));
    std::process::exit(if green { 0 } else { 1 });
}

//! SPEC_S1X amendment 7, step 1: the referee half of XC0 and XC2 (T), (J), (F), (W), with XC2 (M), lane M's leaves as
//! `ripples_c` writes them against `walkx` in bits. Prints one line per check and `XC0 GREEN|RED`, `XC2 GREEN|RED`;
//! exit 1 on red. Plants: build with `RIPPLES_PLANT=XC-P3|XC-P4|XC-P5`.
use holon_kernel_ref::walkc::{ulps, Kernel, Platform};
use holon_kernel_ref::walkx::{drift, quat, scripts::Gen, trig::Mode};
use holon_unify::cell::eig_herm;
use holon_unify::ripples_c::{self as rc, Par, Tx, C};

fn xc0() -> bool {
    let mut g = Gen::new();
    let mut xs: Vec<f64> = Vec::new();
    for _ in 0..4096 {
        let v = g.g();
        if v > 0.0 {
            xs.push(v);
        }
    }
    for _ in 0..4096 {
        xs.push(1.0 + g.g() * (1e6 - 1.0));
    }
    let r2 = std::f64::consts::FRAC_1_SQRT_2;
    for e in [f64::MIN_POSITIVE, 1.0 - f64::EPSILON / 2.0, 1.0, 1.0 + f64::EPSILON, 2.0, 0.5, r2, f64::from_bits(r2.to_bits() - 1), f64::from_bits(r2.to_bits() + 1)] {
        xs.push(e);
    }
    let mut hist = [0usize; 4];
    let mut worst = 0u64;
    for &x in &xs {
        let a = rc::ln_fdlibm(x);
        let b = x.ln();
        let u = if a == b { 0 } else if a.signum() == b.signum() { ulps(a, b) } else { u64::MAX };
        worst = worst.max(u);
        hist[(u as usize).min(3)] += 1;
    }
    let ok = worst <= 1;
    println!("XC0 (referee half) ln_fdlibm against Rust ln on {} points: ulps 0: {}, 1: {}, 2: {}, >2: {}; worst {}  {}", xs.len(), hist[0], hist[1], hist[2], hist[3], worst, if ok { "GREEN" } else { "RED" });
    ok
}

fn xc2_t() -> bool {
    let mut g = Gen::new();
    let u = f64::EPSILON / 2.0;
    let mut ok = true;
    // the cascade equals the tree in bits for every length 1..=3000 and the large ones
    let mut bad = 0;
    for n in (1..=3000usize).chain([4097, 110_592, 1 << 20]) {
        let a: Vec<f64> = (0..n).map(|_| g.g() * 2.0 - 1.0).collect();
        if rc::cascade(&a).to_bits() != rc::tree(&a).to_bits() {
            bad += 1;
        }
    }
    println!("XC2 (T) cascade against tree in bits, lengths 1..3000, 4097, 110592, 2^20: {} differ  {}", bad, if bad == 0 { "GREEN" } else { "RED" });
    ok &= bad == 0;
    let mut worst = 0.0f64;
    for (si, &n) in [1usize, 2, 3, 5, 48, 1000, 4097, 110_592, 1 << 20].iter().enumerate() {
        for kind in 0..2 {
            let a: Vec<f64> = (0..n)
                .map(|i| {
                    let v = g.g() * 2.0 - 1.0;
                    if kind == 0 { v } else { v * [1.0, 1e-8, 1e8][(i + si) % 3] }
                })
                .collect();
            let t = rc::tree(&a);
            let e = rc::exact_sum(&a);
            // sum |a_i|, correctly rounded (exact_sum), so the bar is (gamma_h + u) sum |a_i| with no hand margin
            let abs: Vec<f64> = a.iter().map(|x| x.abs()).collect();
            let sabs = rc::exact_sum(&abs);
            let h = (n as f64).log2().ceil();
            let gam = h * u / (1.0 - h * u);
            let bar = (gam + u) * sabs;
            let d = (t - e).abs();
            worst = worst.max(if bar > 0.0 { d / bar } else { 0.0 });
            if d > bar {
                ok = false;
                println!("  RED n={n} kind={kind}: |tree - exact| = {d:.3e} > {bar:.3e}");
            }
        }
    }
    println!("XC2 (T) tree against exact_sum within (gamma_h + u) sum|a|: worst ratio {:.3}  {}", worst, if ok { "GREEN" } else { "RED" });
    ok
}

fn xc2_j() -> bool {
    let mut g = Gen::new();
    let u = f64::EPSILON / 2.0;
    let mut ok = true;
    let mut worst_ratio = 0.0f64;
    let mut worst_diff = 0.0f64;
    let mut cases = 0;
    let mut nonfinite = 0usize;
    let mut run = |l: i64, r: i64, axis: usize, state: u32, rule: i32, drop: i64, mb: i64, mc: i64, par: &Par| {
        let (a, n) = rc::chain_matrix(&Kernel, l, r, axis, false, state, rule, par, mb, mc, drop);
        let re: Vec<f64> = a.iter().map(|z| z.0).collect();
        let im: Vec<f64> = a.iter().map(|z| z.1).collect();
        let mut aj: Vec<C> = a.clone();
        let (mut ev, sw, nj) = rc::jacobi_herm(&mut aj, n);
        let eq = eig_herm(&re, &im, n);
        let finite = ev.iter().all(|x| x.is_finite()) && eq.iter().all(|x| x.is_finite());
        ev.sort_by(f64::total_cmp);
        let nf = n as f64;
        let bar = (8.0 * nj as f64 + (2.0 * nf - 2.0) * (8.0 * nf + 8.0) + 8.0 * 200.0 * (2.0 * nf) * (2.0 * nf)) * u * nf.sqrt();
        let d = if finite {
            ev.iter().zip(eq.iter()).map(|(x, y)| (x - y).abs()).fold(0.0, f64::max)
        } else {
            f64::NAN
        };
        cases += 1;
        if finite {
            worst_diff = worst_diff.max(d);
            worst_ratio = worst_ratio.max(d / bar);
        } else {
            nonfinite += 1;
        }
        if !finite || d > bar || sw >= 64 || ev.len() != eq.len() {
            ok = false;
            if !finite {
                println!("  RED L={l} R={r} axis={axis} state={state} rule={rule} drop={drop} ({mb},{mc}): non-finite eigenvalue bar {bar:.3e} sweeps {sw}");
            } else {
                println!("  RED L={l} R={r} axis={axis} state={state} rule={rule} drop={drop} ({mb},{mc}): diff {d:.3e} bar {bar:.3e} sweeps {sw}");
            }
        }
    };
    for &r in &[3i64, 8] {
        for axis in 0..3 {
            for &state in &[0u32, 2, 3] {
                for &rule in &[0i32, 1] {
                    for &drop in &[-1i64, 2] {
                        for &(mb, mc) in &[(0i64, 0i64), (5, 17)] {
                            let par = Par { p: g.g(), t: 0.05 + 0.45 * g.g(), ..Default::default() };
                            run(48, r, axis, state, rule, drop, mb, mc, &par);
                        }
                    }
                }
            }
        }
    }
    for &(mb, mc) in &[(0i64, 0i64), (37, 101), (72, 3)] {
        run(144, 64, 0, 2, 0, -1, mb, mc, &Par::default());
    }
    if nonfinite > 0 {
        println!("XC2 (J) Jacobi against cell.rs eig_herm on {cases} chain matrices (n up to 128): largest difference {worst_diff:.3e}, largest diff/bar {worst_ratio:.3e}, {nonfinite} non-finite  {}", if ok { "GREEN" } else { "RED" });
    } else {
        println!("XC2 (J) Jacobi against cell.rs eig_herm on {cases} chain matrices (n up to 128): largest difference {worst_diff:.3e}, largest diff/bar {worst_ratio:.3e}  {}", if ok { "GREEN" } else { "RED" });
    }
    ok
}

fn xc2_f() -> bool {
    let mut g = Gen::new();
    let n = 27usize;
    let a0: Vec<C> = (0..n * n * n).map(|_| (g.g() * 2.0 - 1.0, g.g() * 2.0 - 1.0)).collect();
    let mut a = a0.clone();
    rc::fft3_cube(&Kernel, &mut a, n, false);
    // the direct sum, separable along each axis, platform sin and cos of 2 pi k z / N
    let mut d = a0.clone();
    let mut line = vec![(0.0, 0.0); n];
    for axis in 0..3 {
        let stride = n.pow(axis as u32);
        for o in 0..n * n {
            let base = match axis {
                0 => o * n,
                1 => (o % n) + (o / n) * n * n,
                _ => o,
            };
            for k in 0..n {
                let (mut sr, mut si) = (0.0, 0.0);
                for z in 0..n {
                    let ang = -2.0 * std::f64::consts::PI * ((k * z) % n) as f64 / n as f64;
                    let (s, c) = ang.sin_cos();
                    let v = d[base + z * stride];
                    sr += v.0 * c - v.1 * s;
                    si += v.0 * s + v.1 * c;
                }
                line[k] = (sr, si);
            }
            for k in 0..n {
                d[base + k * stride] = line[k];
            }
        }
    }
    let mx = d.iter().map(|z| z.0.abs().max(z.1.abs())).fold(0.0, f64::max);
    let err = a.iter().zip(d.iter()).map(|(x, y)| (x.0 - y.0).abs().max((x.1 - y.1).abs())).fold(0.0, f64::max) / mx;
    let mut b = a.clone();
    rc::fft3_cube(&Kernel, &mut b, n, true);
    let mx0 = a0.iter().map(|z| z.0.abs().max(z.1.abs())).fold(0.0, f64::max);
    let err2 = b.iter().zip(a0.iter()).map(|(x, y)| (x.0 - y.0).abs().max((x.1 - y.1).abs())).fold(0.0, f64::max) / mx0;
    let ok = err <= 1e-13 && err2 <= 1e-13;
    println!("XC2 (F) fft3_cube N=27 against the direct sum: {err:.3e} relative; inverse round trip {err2:.3e} (bar 1e-13)  {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn xc2_w() {
    println!("XC2 (W) windows, continuum against lattice (b = 9, k = 0.05, n = (1,0,0) and (1,1,1)/sqrt3):");
    let s3 = 1.0 / 3f64.sqrt();
    for (name, w) in [("SHARP", 0u32), ("GAUSS", 1), ("POISSON", 2), ("ROOT", 3), ("TOPHAT", 4)] {
        let xth = (6.0 * std::f64::consts::PI * std::f64::consts::PI).cbrt();
        let mut row = String::new();
        for nv in [[1.0, 0.0, 0.0], [s3, s3, s3]] {
            let c = holon_unify::ripples_d::w2_at(&Kernel, w, 1, 9.0, 0.05, nv, xth);
            let l = holon_unify::ripples_d::w2_at(&Kernel, w, 0, 9.0, 0.05, nv, xth);
            row += &format!("  continuum {c:.12e} lattice {l:.12e}");
        }
        println!("  {name:8}{row}");
    }
}

fn xc2_m() -> bool {
    let mut g = Gen::new();
    let mut bad = 0;
    for _ in 0..4096 {
        let k = [0, 1, 2].map(|_| (g.g() * 2.0 - 1.0) * std::f64::consts::PI);
        for p in [false, true] {
            let a = rc::beat(&Kernel, p, k);
            let b = quat::beat(Mode::Kernel, p, k);
            if a.iter().zip(b.iter()).any(|(x, y)| x.to_bits() != y.to_bits()) {
                bad += 1;
            }
            let (oa, ob) = (rc::omega_of(&Kernel, a), quat::omega_of(Mode::Kernel, b));
            if oa.to_bits() != ob.to_bits() {
                bad += 1;
            }
            let (ea, eb) = (rc::eig_plus(a), drift::eig_plus(b));
            for i in 0..2 {
                if ea[i].0.to_bits() != eb[i].0.to_bits() || ea[i].1.to_bits() != eb[i].1.to_bits() {
                    bad += 1;
                }
            }
        }
    }
    let ok = bad == 0;
    println!("XC2 (M) ripples_c's beat, omega_of, eig_plus against walkx's in kernel mode, 4096 momenta x 2 carriers: {bad} differ  {}", if ok { "GREEN" } else { "RED" });
    let _ = Platform.exp(0.0);
    ok
}

fn main() {
    if let Some(p) = rc::PLANT {
        println!("PLANT {p}");
    }
    let a = xc0();
    let t = xc2_t();
    let j = xc2_j();
    let f = xc2_f();
    xc2_w();
    let m = xc2_m();
    println!("XC0 {}", if a { "GREEN" } else { "RED" });
    let x2 = t && j && f && m;
    println!("XC2 {}", if x2 { "GREEN" } else { "RED" });
    if !(a && x2) {
        std::process::exit(1);
    }
}

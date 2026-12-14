//! Gate L2G2 of `engine/kernel/SPEC_L2.md`: the referee (`holon_kernel_ref::beat2`) against route R's instrument.
//!
//! The instrument is included by path, exactly as the census driver includes it, so the census's instrument and
//! route R's instrument are the code this gate calls.
//!
//! usage: gatel2_ref a | b | c | d | all   [--plant tripleright|wgulp|asinbad|s1shift]
//!   a  bits, platform mode: sigma and point scripts on every pinned world and on P, d6, d7, d9 by name;
//!      dir_points at levels 1 and 2 against gen_points on P (by name and as Cc00o0); names against census names
//!   b  kernel mode: Sigma at the sigma script's points (1e-12 max(1,|v|)); g at 4096 points per world on the
//!      stencil's own scale 1e-12 (S_A/hz + S_B,j/(J hp)), distribution reported
//!   c  the integral on P at level 1, kernel mode against platform mode (stake 2e-11 in X)
//!   d  the trig script against the platform (1e-15 absolute)

#[path = "../../holon-unify/examples/lorentz3c_formula.rs"]
#[allow(dead_code)]
mod formula;

use holon_kernel_ref::beat2::scripts::{point_points, sigma_points, special_points, G, NAMED, SEED, SEED_B, W};
use holon_kernel_ref::beat2::{Beat2, RefPlant, Trig};
use std::f64::consts::PI;

fn inst_point(ctx: &formula::Ctx, l: [f64; 3]) -> ([f64; 8], f64, f64) {
    // run_core's closure f, restated
    let g = formula::g_all(ctx, l);
    let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
    let r5 = r2 * r2 * r2.sqrt();
    let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
    let (hz, hp) = formula::steps(ctx, l, 1.0);
    ([g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0], hz, hp)
}
fn inst_sigma(ctx: &formula::Ctx, z: f64, p: [f64; 3], l: [f64; 3]) -> [f64; 8] {
    let m = formula::sig(ctx, z, p, l);
    let mut o = [0.0; 8];
    for i in 0..4 {
        let c = formula::comp(m, i);
        o[2 * i] = c.re;
        o[2 * i + 1] = c.im;
    }
    o
}
fn bits_eq(a: &[f64], b: &[f64]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(x, y)| x.to_bits() == y.to_bits())
}
fn referee(trig: Trig, plant: RefPlant, kind: i32, mask: i32, o: i32) -> Beat2 {
    let mut b = Beat2::with_plant(trig, plant);
    assert_eq!(b.world(kind, mask, o), 1);
    b
}

// ---------------------------------------------------------------------- L2G2(a)

fn gate_a(plant: RefPlant) -> bool {
    let mut ok = true;
    let mut n_sig = 0usize;
    let mut n_pt = 0usize;
    let mut bad = 0usize;
    let mut check_world = |name: &str, kind: i32, mask: i32, o: i32| {
        let ctx = formula::make_ctx(name, None, false, None);
        let b = referee(Trig::Platform, plant, kind, mask, o);
        for (z, p, l) in sigma_points() {
            n_sig += 1;
            if !bits_eq(&b.sigma(z, p, l), &inst_sigma(&ctx, z, p, l)) {
                bad += 1;
                if bad <= 5 {
                    println!("  sigma differs: {name} z={z:e} p={p:?} l={l:?}");
                }
            }
        }
        let mut pts = point_points(&b, SEED, 64);
        pts.extend(special_points());
        for l in pts {
            n_pt += 1;
            let r = b.point(l);
            let (v, hz, hp) = inst_point(&ctx, l);
            if !bits_eq(&r.v, &v) || r.hz.to_bits() != hz.to_bits() || r.hp.to_bits() != hp.to_bits() {
                bad += 1;
                if bad <= 5 {
                    println!("  point differs: {name} l={l:?} ref={:?} inst={v:?}", r.v);
                }
            }
        }
    };
    for (name, kind, mask, o) in W {
        check_world(name, kind, mask, o);
    }
    for (name, census) in NAMED {
        let (_, kind, mask, o) = *W.iter().find(|w| w.0 == census).unwrap();
        check_world(name, kind, mask, o);
    }
    println!("L2G2(a) sigma and point: {n_sig} sigma points, {n_pt} points, {bad} differ");
    ok &= bad == 0;

    // names against census names, instrument against itself
    let mut nb = 0usize;
    for (name, census) in NAMED {
        let c1 = formula::make_ctx(name, None, false, None);
        let c2 = formula::make_ctx(census, None, false, None);
        let (_, kind, mask, o) = *W.iter().find(|w| w.0 == census).unwrap();
        let b = referee(Trig::Platform, RefPlant::None, kind, mask, o);
        for (z, p, l) in sigma_points() {
            if !bits_eq(&inst_sigma(&c1, z, p, l), &inst_sigma(&c2, z, p, l)) {
                nb += 1;
            }
        }
        let mut pts = point_points(&b, SEED, 64);
        pts.extend(special_points());
        for l in pts {
            if !bits_eq(&inst_point(&c1, l).0, &inst_point(&c2, l).0) {
                nb += 1;
            }
        }
    }
    println!("L2G2(a) the instrument by name against itself by census name: {nb} differ");
    ok &= nb == 0;

    // dir_points against gen_points on P, by name and as Cc00o0, levels 1 and 2
    for lev in [1usize, 2] {
        for name in ["P", "Cc00o0"] {
            let ctx = formula::make_ctx(name, None, false, None);
            let pts = formula::gen_points(&ctx, &formula::level(lev));
            let mut b = referee(Trig::Platform, plant, 0, 0, 0);
            assert_eq!(b.level(lev as i32), 1);
            let mut i = 0usize;
            let mut diff = 0usize;
            for d in 0..b.ndir() {
                let dp = b.dir_points(d).expect("fold");
                for (l, w, tag) in dp {
                    let q = &pts[i];
                    if !(bits_eq(&l, &q.l) && w.to_bits() == q.w.to_bits() && tag == q.tag) {
                        diff += 1;
                        if diff <= 3 {
                            println!("  point {i} (direction {d}) differs: ref ({l:?}, {w:e}, {tag}) inst ({:?}, {:e}, {})", q.l, q.w, q.tag);
                        }
                    }
                    i += 1;
                }
            }
            let same_len = i == pts.len();
            println!("L2G2(a) dir_points level {lev} on {name}: {i} referee points, {} instrument points, {diff} differ", pts.len());
            ok &= same_len && diff == 0;
        }
    }
    println!("GATE L2G2a {}", if ok { "PASS" } else { "FAIL" });
    ok
}

// ---------------------------------------------------------------------- L2G2(b)

fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let th: usize = std::env::var("L2_THREADS").ok().and_then(|v| v.parse().ok()).unwrap_or(4);
    let mut out: Vec<Option<T>> = (0..n).map(|_| None).collect();
    let chunk = n.div_ceil(th).max(1);
    std::thread::scope(|s| {
        for (ci, part) in out.chunks_mut(chunk).enumerate() {
            let f = &f;
            s.spawn(move || {
                for (k, slot) in part.iter_mut().enumerate() {
                    *slot = Some(f(ci * chunk + k));
                }
            });
        }
    });
    out.into_iter().map(|x| x.unwrap()).collect()
}

fn gate_b(plant: RefPlant) -> bool {
    let mut ok = true;
    // Sigma bar at the sigma script's points
    let mut worst_s = 0.0f64;
    for (name, kind, mask, o) in W {
        let ctx = formula::make_ctx(name, None, false, None);
        let b = referee(Trig::Kernel, plant, kind, mask, o);
        for (z, p, l) in sigma_points() {
            let r = b.sigma(z, p, l);
            let v = inst_sigma(&ctx, z, p, l);
            for k in 0..8 {
                worst_s = worst_s.max((r[k] - v[k]).abs() / v[k].abs().max(1.0));
            }
        }
    }
    println!("L2G2(b) Sigma, kernel mode against the instrument: worst |d|/max(1,|v|) = {worst_s:.3e} (bar 1e-12)");
    ok &= worst_s <= 1e-12;

    // g on the stencil's own scale, 4096 points per world formed on the instrument's side
    let mut all_worst = 0.0f64;
    for (name, kind, mask, o) in W {
        let ctx = formula::make_ctx(name, None, false, None);
        let bp = referee(Trig::Platform, RefPlant::None, kind, mask, o); // directions: bit-equal to the instrument's (L2G2(a))
        let bk = referee(Trig::Kernel, plant, kind, mask, o);
        let mut g = G::new(SEED_B);
        let nd = bp.ndir();
        let mut ls = Vec::new();
        for _ in 0..4096 {
            let d = ((g.g() * nd as f64).floor() as usize).min(nd - 1);
            let gr = g.g();
            let (n, _) = bp.direction(d);
            let r = gr * formula::fold_radius(&ctx, n);
            ls.push([r * n[0], r * n[1], r * n[2]]);
        }
        let res: Vec<(f64, bool)> = par(ls.len(), |i| {
            let l = ls[i];
            let k = bk.point(l);
            let gi = formula::g_all(&ctx, l);
            let (hz, hp) = formula::steps(&ctx, l, 1.0);
            let clamp = hz == 1e-13 || hz == 0.02 || hp == 1e-12 || hp == 0.02;
            let mut worst = 0.0f64;
            for j in 0..3 {
                let scale = 1e-12 * (k.s_a / k.hz + k.s_b[j] / (bk.j * k.hp));
                worst = worst.max((k.v[j] - gi[j]).abs() / scale);
            }
            (worst, clamp)
        });
        let mut ratios: Vec<f64> = res.iter().filter(|r| !r.1).map(|r| r.0).collect();
        let clamped: Vec<f64> = res.iter().filter(|r| r.1).map(|r| r.0).collect();
        ratios.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let q = |f: f64| if ratios.is_empty() { 0.0 } else { ratios[((ratios.len() - 1) as f64 * f).round() as usize] };
        let mx = ratios.last().cloned().unwrap_or(0.0);
        let cmx = clamped.iter().cloned().fold(0.0, f64::max);
        println!(
            "  {name:8} ratio to bar: median {:.2e}  99.9% {:.2e}  max {:.2e}   clamped points {} (max ratio {:.2e}, no bar)",
            q(0.5),
            q(0.999),
            mx,
            clamped.len(),
            cmx
        );
        all_worst = all_worst.max(mx);
    }
    println!("L2G2(b) g: worst ratio to the scaled bar {all_worst:.3e} (pass at <= 1)");
    ok &= all_worst <= 1.0;
    println!("GATE L2G2b {}", if ok { "PASS" } else { "FAIL" });
    ok
}

// ---------------------------------------------------------------------- L2G2(c)

/// The whole level-`lev` integral of a world through the referee: direction partials summed in rising `d` by
/// Neumaier (SPEC_L2 section 3). Returns the 24 totals and the point count.
pub fn integral(trig: Trig, plant: RefPlant, kind: i32, mask: i32, o: i32, lev: i32) -> ([f64; 24], i64) {
    let mut b = referee(trig, plant, kind, mask, o);
    assert_eq!(b.level(lev), 1);
    let nd = b.ndir();
    let b = &b;
    let parts: Vec<([f64; 24], i64)> = par(nd, |d| {
        let mut bb = b.clone();
        bb.dir(d as i64)
    });
    let mut s = [0.0f64; 24];
    let mut c = [0.0f64; 24];
    let mut n = 0i64;
    for (p, k) in &parts {
        assert!(*k > 0, "direction refused or without a fold");
        n += k;
        for i in 0..24 {
            let t = s[i] + p[i];
            if s[i].abs() >= p[i].abs() {
                c[i] += (s[i] - t) + p[i];
            } else {
                c[i] += (p[i] - t) + s[i];
            }
            s[i] = t;
        }
    }
    let mut out = [0.0; 24];
    for i in 0..24 {
        out[i] = s[i] + c[i];
    }
    (out, n)
}
pub fn x_of(pv: f64) -> f64 {
    -(pv / (2.0 * PI).powi(3) + 1.0 / (24.0 * PI * PI))
}

fn gate_c(plant: RefPlant) -> bool {
    let (tp, np) = integral(Trig::Platform, RefPlant::None, 0, 0, 0, 1);
    let (tk, nk) = integral(Trig::Kernel, plant, 0, 0, 0, 1);
    let mut worst = 0.0f64;
    for j in 0..3 {
        let d = (x_of(tk[j]) - x_of(tp[j])).abs();
        println!("  j={j}: X platform {:+.13e}  kernel {:+.13e}  |d| {d:.3e}", x_of(tp[j]), x_of(tk[j]));
        worst = worst.max(d);
    }
    println!("  points {np} {nk}; volume platform {:.12} kernel {:.12}", tp[3], tk[3]);
    let ok = worst <= 2e-11 && np == nk;
    println!("GATE L2G2c {} worst |X_kernel - X_platform| = {worst:.3e} on P at level 1 (stake 2e-11)", if ok { "PASS" } else { "FAIL" });
    ok
}

// ---------------------------------------------------------------------- L2G2(d)

fn gate_d(plant: RefPlant) -> bool {
    let b = Beat2::with_plant(Trig::Kernel, plant);
    let mut g = G::new(SEED);
    let mut worst_a = 0.0f64;
    let mut worst_t = 0.0f64;
    for _ in 0..4096 {
        let x = g.g();
        worst_a = worst_a.max((b.l2_asin(x) - x.asin()).abs());
    }
    for _ in 0..4096 {
        let y = g.g();
        let x = (g.g() - 0.5) * 3.0;
        worst_t = worst_t.max((b.l2_atan2(y, x) - y.atan2(x)).abs());
    }
    let mut edge_ok = true;
    for x in [0.0, 1e-300, 0.5, 1.0 - f64::EPSILON / 2.0, 1.0] {
        let d = (b.l2_asin(x) - x.asin()).abs();
        worst_a = worst_a.max(d);
    }
    for (y, x) in [(0.0, 1.0), (0.0, -1.0), (1.0, 0.0), (1.0, -0.0), (1e-300, 1.0), (1.0, 1e-300), (1e-300, -1.0), (0.0, -0.0)] {
        let k = b.l2_atan2(y, x);
        let p = f64::atan2(y, x);
        worst_t = worst_t.max((k - p).abs());
        if k.is_nan() {
            edge_ok = false;
        }
    }
    let ok = worst_a <= 1e-15 && worst_t <= 1e-15 && edge_ok;
    println!("GATE L2G2d {} asin worst {worst_a:.3e}, atan2 worst {worst_t:.3e} (bar 1e-15 absolute)", if ok { "PASS" } else { "FAIL" });
    ok
}


// ---------------------------------------------------------------------- L2G5: the points and the instrument's time

/// L2G2(b)'s 4096 points of one world, formed on the instrument's side.
fn b_points(name: &str, kind: i32, mask: i32, o: i32) -> Vec<[f64; 3]> {
    let ctx = formula::make_ctx(name, None, false, None);
    let bp = referee(Trig::Platform, RefPlant::None, kind, mask, o);
    let mut g = G::new(SEED_B);
    let nd = bp.ndir();
    let mut ls = Vec::new();
    for _ in 0..4096 {
        let d = ((g.g() * nd as f64).floor() as usize).min(nd - 1);
        let gr = g.g();
        let (n, _) = bp.direction(d);
        let r = gr * formula::fold_radius(&ctx, n);
        ls.push([r * n[0], r * n[1], r * n[2]]);
    }
    ls
}

/// `points <census name> <file>`: write the 4096 points as hex lines; `time <census name> <seconds>`: the instrument's
/// g_all plus f on them, single thread, repeated passes until the time is spent; prints ns per point of each pass.
fn speed(mode: &str, a: &[String]) {
    let name = a[2].as_str();
    let (_, kind, mask, o) = *W.iter().find(|w| w.0 == name).expect("a pinned world");
    let ls = b_points(name, kind, mask, o);
    if mode == "points" {
        let mut s = String::new();
        for l in &ls {
            s.push_str(&format!("{:016x} {:016x} {:016x}\n", l[0].to_bits(), l[1].to_bits(), l[2].to_bits()));
        }
        std::fs::write(&a[3], s).unwrap();
        return;
    }
    let secs: f64 = a[3].parse().unwrap();
    let ctx = formula::make_ctx(name, None, false, None);
    let mut sink = 0.0;
    let t0 = std::time::Instant::now();
    loop {
        let t = std::time::Instant::now();
        for l in &ls {
            sink += inst_point(&ctx, *l).0[0];
        }
        let ns = t.elapsed().as_nanos() as f64 / ls.len() as f64;
        println!("instrument {name} pass: {ns:.0} ns a point");
        if t0.elapsed().as_secs_f64() >= secs {
            break;
        }
    }
    eprintln!("sink {sink}");
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let mode = a.get(1).map(|s| s.as_str()).unwrap_or("all");
    if mode == "points" || mode == "time" {
        speed(mode, &a);
        return;
    }
    let plant = match a.iter().position(|x| x == "--plant").and_then(|i| a.get(i + 1)).map(|s| s.as_str()) {
        None => RefPlant::None,
        Some("tripleright") => RefPlant::TripleRight,
        Some("wgulp") => RefPlant::WgUlp,
        Some("asinbad") => RefPlant::AsinBad,
        Some("s1shift") => RefPlant::S1Shift,
        Some(x) => panic!("unknown plant {x}"),
    };
    if plant != RefPlant::None {
        println!("PLANT {plant:?}");
    }
    let t0 = std::time::Instant::now();
    let mut ok = true;
    if mode == "d" || mode == "all" {
        ok &= gate_d(plant);
    }
    if mode == "a" || mode == "all" {
        ok &= gate_a(plant);
    }
    if mode == "b" || mode == "all" {
        ok &= gate_b(plant);
    }
    if mode == "c" || mode == "all" {
        ok &= gate_c(plant);
    }
    println!("L2G2 {mode}: {} ({:.0} s)", if ok { "all green" } else { "RED" }, t0.elapsed().as_secs_f64());
    std::process::exit(if ok { 0 } else { 1 });
}

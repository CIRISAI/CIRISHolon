//! ARRAY-DRIVE-1 amendment 4: the medium M (an ossicle of three coupled Lorenz oscillators on every SM), one capture.
//!
//! usage: array-medium1 <arm> <kappa> <noise> <theta_deg> <seconds> <tsens> <kick> <seed> <out_stem> [order_file]
//!   arm: c0 | s | n | w | f     (none; the slab; its interior; its walls; a far block)
//! Writes <out_stem>.amd (the 1 ms grid of each ossicle's a.x and of its cycle count) and <out_stem>.json.
use cudarc::driver::{CudaContext, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use serde_json::json;
use std::io::Write;

const PTX: &str = include_str!("../../kernels/array_medium.ptx");
const BLOCK_THREADS: u32 = 1024;
const WORK_ITERS: u32 = 4000;
const CAP: u32 = 200_000;
const STRIDE: u32 = 1;
const PRE_NS: u64 = 3_000_000_000; // settle before recording
const KICK_AT_NS: u64 = 2_000_000_000; // into the recording
fn bin_ns() -> u64 { std::env::var("ARRAY_MEDIUM_BIN_NS").ok().and_then(|s| s.parse().ok()).unwrap_or(1_000_000) }
fn rho0() -> f32 { std::env::var("ARRAY_MEDIUM_RHO0").ok().and_then(|s| s.parse().ok()).unwrap_or(28.0) }
fn kick_at_ns() -> u64 { std::env::var("ARRAY_MEDIUM_KICK_AT_NS").ok().and_then(|s| s.parse().ok()).unwrap_or(KICK_AT_NS) }

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 10 {
        eprintln!("usage: array-medium1 <arm> <kappa> <noise> <theta_deg> <seconds> <tsens> <kick> <seed> <out_stem> [order_file]");
        std::process::exit(2);
    }
    let arm = a[1].as_str();
    let f = |i: usize| a[i].parse::<f32>().expect("number");
    let (kappa, noise, theta_deg, secs, tsens, kick) = (f(2), f(3), f(4), f(5), f(6), f(7));
    let seed: u32 = a[8].parse().expect("seed");
    let stem = &a[9];
    let e = |x: cudarc::driver::DriverError| format!("{x:?}");
    let ctx = CudaContext::new(0).expect("context");
    let stream = ctx.default_stream();
    let module = ctx.load_module(Ptx::from_src(PTX)).expect("module");
    let f_run = module.load_function("medium_run").expect("medium_run");
    let f_gt = module.load_function("read_gtimer_m").expect("read_gtimer_m");
    let n: usize = 76;

    // Amendment 5: one ossicle a pair, on the even SM; the odd SM of a pair carries nothing. The chain is an order of
    // the 38 pairs (even SM numbers), by default pair order.
    let np = n / 2;
    let order: Vec<usize> = match a.get(10) {
        Some(p) => std::fs::read_to_string(p).expect("order file").split_whitespace().map(|s| s.parse().unwrap()).collect(),
        None => (0..np).map(|k| 2 * k).collect(),
    };
    assert_eq!(order.len(), np);
    assert!(order.iter().all(|&s| s % 2 == 0 && s < n));
    let mut pos = vec![usize::MAX; n];
    for (p, &s) in order.iter().enumerate() {
        pos[s] = p;
    }
    let mut nb = vec![0i32; 2 * n];
    for (p, &s) in order.iter().enumerate() {
        nb[2 * s] = order[if p == 0 { 0 } else { p - 1 }] as i32;
        nb[2 * s + 1] = order[if p + 1 == np { p } else { p + 1 }] as i32;
    }
    // Positions along the 38-pair chain: source 0..=1; the block 14..=21 (its boundary pairs 14, 15 and 20, 21);
    // far 30..=37.
    let in_set = |p: usize| -> bool {
        match arm {
            "s" => (14..=21).contains(&p),
            "n" => (16..=19).contains(&p),
            "w" => p == 14 || p == 15 || p == 20 || p == 21,
            "f" => (30..=37).contains(&p),
            _ => false,
        }
    };
    let role: Vec<i32> = (0..n).map(|s| if pos[s] == usize::MAX { 0 } else if pos[s] <= 1 { 3 } else { 1 }).collect();
    let ticks: Vec<i32> = (0..n).map(|s| if pos[s] != usize::MAX && in_set(pos[s]) { 2 } else { 1 }).collect();

    let role_d = stream.memcpy_stod(&role).map_err(e).unwrap();
    let nb_d = stream.memcpy_stod(&nb).map_err(e).unwrap();
    let ticks_d = stream.memcpy_stod(&ticks).map_err(e).unwrap();
    let mut claim = stream.alloc_zeros::<i32>(n).map_err(e).unwrap();
    let mut xs = stream.alloc_zeros::<f32>(n).map_err(e).unwrap();
    let mut out = stream.alloc_zeros::<u64>(n * CAP as usize * 2).map_err(e).unwrap();
    let mut count = stream.alloc_zeros::<u32>(n).map_err(e).unwrap();
    let mut placed = stream.alloc_zeros::<u32>(n).map_err(e).unwrap();
    let mut resets = stream.alloc_zeros::<u32>(n).map_err(e).unwrap();
    let mut updates = stream.alloc_zeros::<u32>(n).map_err(e).unwrap();

    let mut gt = stream.alloc_zeros::<u64>(1).map_err(e).unwrap();
    {
        let mut b = stream.launch_builder(&f_gt);
        b.arg(&mut gt);
        unsafe { b.launch(LaunchConfig { grid_dim: (1, 1, 1), block_dim: (32, 1, 1), shared_mem_bytes: 0 }) }.map_err(e).unwrap();
    }
    let now = stream.memcpy_dtov(&gt).map_err(e).unwrap()[0];
    let t_rec = now + 50_000_000 + PRE_NS;
    let t_kick = t_rec + kick_at_ns();
    let rho0v = rho0();
    let bin = bin_ns();
    let t_end = t_rec + (secs as f64 * 1e9) as u64;
    let theta = theta_deg.to_radians();
    let (dt, eps) = (0.025f32, 0.003f32);
    {
        let mut b = stream.launch_builder(&f_run);
        b.arg(&role_d).arg(&nb_d).arg(&ticks_d).arg(&mut claim).arg(&mut xs).arg(&mut out)
            .arg(&CAP).arg(&STRIDE).arg(&t_rec).arg(&t_kick).arg(&t_end)
            .arg(&WORK_ITERS).arg(&dt).arg(&eps).arg(&theta).arg(&noise).arg(&kappa).arg(&tsens).arg(&kick).arg(&rho0v)
            .arg(&seed).arg(&mut count).arg(&mut placed).arg(&mut resets).arg(&mut updates);
        unsafe { b.launch(LaunchConfig { grid_dim: (n as u32, 1, 1), block_dim: (BLOCK_THREADS, 1, 1), shared_mem_bytes: 0 }) }.map_err(e).unwrap();
    }
    let cnt = stream.memcpy_dtov(&count).map_err(e).unwrap();
    let plc = stream.memcpy_dtov(&placed).map_err(e).unwrap();
    let rst = stream.memcpy_dtov(&resets).map_err(e).unwrap();
    let upd = stream.memcpy_dtov(&updates).map_err(e).unwrap();
    let raw = stream.memcpy_dtov(&out).map_err(e).unwrap();

    let n_bins = ((t_end - t_rec) / bin) as usize;
    let mut gx = vec![0f32; n * n_bins];
    let mut gc = vec![0f32; n * n_bins];
    for s in 0..n {
        let mut sx = vec![0f64; n_bins];
        let mut sc = vec![0f64; n_bins];
        let mut k = vec![0u32; n_bins];
        for i in 0..cnt[s] as usize {
            let t = raw[(s * CAP as usize + i) * 2];
            let v = raw[(s * CAP as usize + i) * 2 + 1];
            let b = ((t - t_rec) / bin) as usize;
            if b < n_bins {
                sx[b] += f32::from_bits((v >> 32) as u32) as f64;
                sc[b] += (v & 0xffff_ffff) as f64;
                k[b] += 1;
            }
        }
        let (mut lx, mut lc) = (0f32, 0f32);
        for b in 0..n_bins {
            if k[b] > 0 {
                lx = (sx[b] / k[b] as f64) as f32;
                lc = (sc[b] / k[b] as f64) as f32;
            }
            gx[s * n_bins + b] = lx;
            gc[s * n_bins + b] = lc;
        }
    }
    let mut w = std::io::BufWriter::new(std::fs::File::create(format!("{stem}.amd")).expect("out"));
    w.write_all(b"AMD1").unwrap();
    w.write_all(&(n as u32).to_le_bytes()).unwrap();
    w.write_all(&(n_bins as u32).to_le_bytes()).unwrap();
    w.write_all(&((kick_at_ns() / bin) as u32).to_le_bytes()).unwrap();
    for v in gx.iter().chain(gc.iter()) {
        w.write_all(&v.to_le_bytes()).unwrap();
    }
    w.flush().unwrap();
    let meta = json!({"arm": arm, "kappa": kappa, "noise": noise, "theta_deg": theta_deg, "seconds": secs, "tsens": tsens, "kick": kick,
        "seed": seed, "dt": dt, "eps": eps, "work_iters": WORK_ITERS, "stride": STRIDE, "bin_ns": bin, "kick_bin": kick_at_ns() / bin, "rho0": rho0v,
        "order": order, "ticks": ticks, "count": cnt, "placed": plc, "resets": rst, "updates": upd});
    std::fs::write(format!("{stem}.json"), serde_json::to_string(&meta).unwrap()).unwrap();
    let placed_n = (0..n).filter(|&s| role[s] != 0 && plc[s] > 0).count();
    let mean_upd = upd.iter().map(|&u| u as f64).sum::<f64>() / np as f64;
    println!("arm {arm} kappa {kappa} noise {noise} theta {theta_deg} tsens {tsens} kick {kick}: placed {placed_n} of {np}; updates a second {:.0}; resets {}; records per SM {:.0}",
        mean_upd / (secs as f64 + 3.05), rst.iter().sum::<u32>(), cnt.iter().map(|&c| c as f64).sum::<f64>() / np as f64);
}

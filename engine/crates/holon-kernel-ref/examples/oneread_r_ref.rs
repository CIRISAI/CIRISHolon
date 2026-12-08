//! ONE-READ-1's lane R host, the referee's side (`conformance/omega/one_read1/RUN_PLAN.md`, section 6; the host is
//! `engine/kernel/gate_s1x/oneread_r.mjs`). Nothing here reads a stake row. Two subcommands:
//!
//! - `prep --l L --place P --d D --axis a,b,c --modes N [--eps E --turn a,b,c] [--staked]`: the referee's inputs to one point, as
//!   bits (amendment 6 section 2: the host never forms an axis, a state or a weight). V-C's sub-steps (`carriers()`); the modes off
//!   the cone at `L` in index order (`mode_k`, `beat_from_n`, `CONE_BAR`, as G4), the first `N` (0: all); per mode the three
//!   class states `psi_lc` made as G4 makes them (`band_plus`, `qi = r (2L/3)`, `C::cis`, `vnorm`; the frozen MOVING-READ-1
//!   crate); `sigma2 = 2 sigma` per beat for 512 beats from `Plane { c: 0, d }` (refused unless an integer the lane takes); the
//!   read's class `round(2 sigma_0) mod 3`; with `--eps`, the turned axis per beat by amendment 6 section 2's operation order.
//!   ONE-READ-1's staked point (L = 12, place 0, d in {+3, 0, +2}, the four axes of section 7) is refused without --staked (exit 3).
//! - `weights --h H`: `kraus`'s two weights `(c0, s1)` at `h` with the kernel's `exp` (`kscript::k_weights`, amendment 5).
//! - `run --log <file> [--check]`: executes a call log on lane R's referee (`ApiR`, kernel mode) and prints `<call> = <return>` per
//!   line; with `--check`, also compares the log's own returns bit for bit and ends with a `replay:` line (exit 1 on any
//!   difference). The `fit` line is the host's arithmetic done on the referee: `rate_fit(series, 64, 512)` (the frozen
//!   `moving_read::rate_fit`) over the fidelities since the last `pure`, and the series' `e_G` (ONE-READ-1 amendment 2 (d2),
//!   `E_R = 256 u`), as two f64 bit strings.
#![allow(dead_code)]
#[path = "common/kscript.rs"]
mod kscript;

use holon_kernel_ref::walkr::record::{carriers, ApiR};
use holon_kernel_ref::walkr::{Mode, C};
use mr1_frozen::held_reads::{beat_from_n, dot3, mode_k, CONE_BAR};
use mr1_frozen::moving_read::{self as mr, Plane};
use std::f64::consts::PI;

fn arg(a: &[String], n: &str) -> Option<String> {
    a.iter().position(|x| x == n).map(|k| a[k + 1].clone())
}
fn hx(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}
fn fx(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).expect("hex f64"))
}
fn v3(s: &str) -> [f64; 3] {
    let v: Vec<f64> = s.split(',').map(|x| x.parse::<f64>().expect("axis component")).collect();
    [v[0], v[1], v[2]]
}

/// amendment 6 section 2: `n_t = turned(t)`, Rodrigues in `lane4_point`'s operation order
fn turned(n0: [f64; 3], w: [f64; 3], eps: f64, t: usize) -> [f64; 3] {
    let th = eps * t as f64;
    let (sn, c) = th.sin_cos();
    let wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
    let wd = dot3(w, n0);
    [0, 1, 2].map(|i| n0[i] * c + wxn[i] * sn + w[i] * wd * (1.0 - c))
}

fn prep(a: &[String]) {
    let l: usize = arg(a, "--l").expect("--l").parse().unwrap();
    let place: usize = arg(a, "--place").expect("--place").parse().unwrap();
    let d: f64 = arg(a, "--d").expect("--d").parse().unwrap();
    let ax = v3(&arg(a, "--axis").expect("--axis"));
    let nmodes: usize = arg(a, "--modes").map(|x| x.parse().unwrap()).unwrap_or(0);
    let eps: f64 = arg(a, "--eps").map(|x| x.parse().unwrap()).unwrap_or(0.0);
    let w = arg(a, "--turn").map(|x| v3(&x));
    let (r2, r3) = (std::f64::consts::FRAC_1_SQRT_2, 3f64.sqrt());
    let staked_axes = [[1.0 / r3, 1.0 / r3, 1.0 / r3], [0.0, 0.0, 1.0], [r2, r2, 0.0], [1.0 / 3.0, 2.0 / 3.0, 2.0 / 3.0]];
    let staked = l == 12 && place == 0 && [3.0, 0.0, 2.0].contains(&d) && staked_axes.contains(&ax);
    if staked && !a.iter().any(|x| x == "--staked") {
        eprintln!("oneread_r_ref prep: L 12, place 0, d {}, axis {:?} is ONE-READ-1's staked point (G4, section 7's floor 4, campaign 131); refused without --staked", d, ax);
        std::process::exit(3);
    }
    let cars = carriers();
    // V-C as lane R's scripts write it (`carriers()`), checked bit for bit against the instrument's `Carrier::Vc { start: 0 }`
    let vc = cars.iter().find(|(nm, _)| *nm == "V-C").expect("carriers() has V-C").1.clone();
    let subs = mr::Carrier::Vc { start: 0 }.subs();
    assert!(subs.len() == vc.len() && subs.iter().zip(&vc).all(|(a, b)| a.0 as f64 == b.0 && a.1.to_bits() == b.1.to_bits()), "carriers()'s V-C differs from Carrier::Vc's");
    let plane = Plane { c: 0.0, d };
    let mut modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > CONE_BAR
        })
        .collect();
    if nmodes > 0 {
        modes.truncate(nmodes);
    }
    let m3 = 2 * l / 3;
    let sigma0 = plane.sigma(&subs, place, 0, l);
    let read_class = ((2.0 * sigma0).round() as i64).rem_euclid(3);
    let s2: Vec<String> = (0..512)
        .map(|b| {
            let s = 2.0 * plane.sigma(&subs, place, b, l);
            if s != s.round() || s.abs() > (1u64 << 24) as f64 {
                eprintln!("oneread_r_ref prep: 2 sigma = {} at beat {} is not an integer the lane takes (amendment 5 section 4); the point is refused", s, b);
                std::process::exit(4);
            }
            (s as i64).to_string()
        })
        .collect();
    let mut ms = Vec::new();
    for k in &modes {
        let blk = mr::Block::new(l, *k, subs.clone(), place, ax);
        let u = blk.band_plus().expect("band + off the cone");
        let mut psis = Vec::new();
        for lc in 0..3 {
            let mut psi = vec![mr::C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = mr::C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = mr::vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            psis.push(format!("[{}]", psi.iter().flat_map(|c| [format!("\"{}\"", hx(c.re)), format!("\"{}\"", hx(c.im))]).collect::<Vec<_>>().join(",")));
        }
        ms.push(format!("{{\"k\":[\"{}\",\"{}\",\"{}\"],\"psi\":[{}]}}", hx(k[0]), hx(k[1]), hx(k[2]), psis.join(",")));
    }
    let axes = match w {
        Some(w) if eps != 0.0 => format!(
            "[{}]",
            (0..512).map(|t| turned(ax, w, eps, t)).map(|n| format!("[\"{}\",\"{}\",\"{}\"]", hx(n[0]), hx(n[1]), hx(n[2]))).collect::<Vec<_>>().join(",")
        ),
        _ => "null".into(),
    };
    println!(
        "{{\"l\":{},\"place\":{},\"d\":\"{}\",\"axis\":[\"{}\",\"{}\",\"{}\"],\"n\":{},\"read_class\":{},\"subs\":[{}],\"sigma2\":[{}],\"modes\":[{}],\"axes\":{}}}",
        l, place, hx(d), hx(ax[0]), hx(ax[1]), hx(ax[2]), 4 * l, read_class,
        vc.iter().map(|(x, s)| format!("[\"{}\",\"{}\"]", hx(*x), hx(*s))).collect::<Vec<_>>().join(","),
        s2.join(","), ms.join(","), axes
    );
}

fn weights(a: &[String]) {
    let h: f64 = fx(&arg(a, "--h").expect("--h"));
    let (c0, s1) = kscript::k_weights(h);
    println!("{{\"c0\":\"{}\",\"s1\":\"{}\"}}", hx(c0), hx(s1));
}

/// ONE-READ-1 amendment 2 (d2): `e_G = sum_t |w_t| t E_R / (F_t - t E_R)`, `t = 64 .. 512`, `E_R = 256 u`
fn e_g(f: &[f64]) -> f64 {
    let er = 256.0 * (f64::EPSILON / 2.0);
    let n = 449.0;
    let (sx, sxx): (f64, f64) = (64..=512).fold((0.0, 0.0), |a, t| (a.0 + t as f64, a.1 + (t * t) as f64));
    let den = n * sxx - sx * sx;
    (64..=512usize)
        .map(|t| {
            let w = ((n * t as f64 - sx) / den).abs();
            let d = t as f64 * er;
            if f[t - 1] <= d {
                return f64::INFINITY;
            }
            w * d / (f[t - 1] - d)
        })
        .sum()
}

fn run(a: &[String]) -> bool {
    let check = a.iter().any(|x| x == "--check");
    let text = std::fs::read_to_string(arg(a, "--log").expect("--log")).expect("read the log");
    let mut api = ApiR::new(Mode::Kernel);
    let (mut n, mut bad) = (0usize, 0usize);
    let mut first = Vec::new();
    let mut series: Vec<f64> = Vec::new();
    for line in text.lines() {
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let (lhs, want) = match line.split_once(" = ") {
            Some((l, w)) => (l, Some(w)),
            None => (line, None),
        };
        let v: Vec<&str> = lhs.split(' ').collect();
        let i = |k: usize| -> i32 { v[k].parse().expect("i32") };
        let f = |k: usize| -> f64 { fx(v[k]) };
        let got: String = match v[0] {
            "subs" => {
                let ns = i(1) as usize;
                for j in 0..ns.min(api.subs_mem.len()) {
                    api.subs_mem[j] = (f(2 + 2 * j), f(3 + 2 * j));
                }
                api.sxr_subs(i(1)).to_string()
            }
            "block" => api.sxr_block(i(1), [f(2), f(3), f(4)], i(5), [f(6), f(7), f(8)]).to_string(),
            "vec" => {
                let vv: Vec<C> = (0..(v.len() - 1) / 2).map(|j| C::new(f(1 + 2 * j), f(2 + 2 * j))).collect();
                if vv.len() == api.n {
                    api.vec = vv;
                }
                "-".into()
            }
            "pure" => {
                series.clear();
                api.sxr_pure().to_string()
            }
            "walk" => api.sxr_walk().to_string(),
            "read" => api.sxr_read(i(1), i(2), f(3)).to_string(),
            "kread" => api.sxr_kread(i(1), f(2), f(3), f(4)).to_string(),
            "fid" => {
                let x = api.sxr_fid();
                series.push(x);
                hx(x)
            }
            "refusals" => api.refusals.to_string(),
            "fit" => {
                assert!(series.len() >= 512, "fit over {} beats; the window is 64 to 512", series.len());
                format!("{} {}", hx(mr::rate_fit(&series, 64, 512)), hx(e_g(&series)))
            }
            "axis" => {
                eprintln!("oneread_r_ref run: `axis` is SPEC_S1X amendment 6's sxr_axis; ApiR::sxr_axis is not built on this branch (amendment 6's build is owed)");
                std::process::exit(5);
            }
            c => panic!("unknown call {}", c),
        };
        n += 1;
        if let Some(w) = want {
            if check && w != got {
                bad += 1;
                if first.len() < 5 {
                    first.push(format!("call {}: {} -> kernel {}, referee {}", n, &lhs[..lhs.len().min(60)], w, got));
                }
            }
        }
        println!("{} = {}", &lhs[..lhs.find(' ').unwrap_or(lhs.len())], got);
    }
    if check {
        println!("replay: {} calls on ApiR (kernel mode); {} returns differ in any bit", n, bad);
        for l in &first {
            println!("  {}", l);
        }
    }
    bad == 0
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("prep") => prep(&a),
        Some("weights") => weights(&a),
        Some("run") => {
            if !run(&a) {
                std::process::exit(1);
            }
        }
        _ => {
            eprintln!("usage: oneread_r_ref prep ... | weights --h <hex> | run --log <file> [--check]");
            std::process::exit(2);
        }
    }
}

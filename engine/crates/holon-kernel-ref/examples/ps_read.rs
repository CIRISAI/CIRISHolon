//! PARTNER-SPEED-1 line E's read on the referee (stake b7dc0d4c, amendments 1 to 3): Route R on region F at a level of
//! `beat2::Beat2`'s world P, the photino-selectron integrand of `holon_kernel_ref::ps` (F3, lambda = 1), threads over
//! directions, the parts summed in rising direction by Neumaier's compensated sum. Prints the three axes, the axis mean
//! `delta_f^Y = -[(2 pi)^-3 PV + C_0^Y/(16 pi^2)]` with `C_0^Y = -2/3`, the beside lines of amendment 1, the point count and
//! the seconds. `rate` mode times one direction and prints the points a second a thread.
//! usage: ps_read <level> [threads]   |   ps_read rate <level>
use holon_kernel_ref::beat2::{Beat2, Trig};
use holon_kernel_ref::ps::Ps;
use std::sync::{Arc, Mutex};

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.get(1).map(|s| s.as_str()) == Some("rate") {
        let level: i32 = a[2].parse().unwrap();
        let mut b = Beat2::new(Trig::Kernel);
        assert_eq!(b.world(0, 0, 0), 1);
        assert_eq!(b.level(level), 1);
        let ps = Ps::new(1.0, 3, 0);
        let t0 = std::time::Instant::now();
        let mut n = 0i64;
        for d in [0usize, b.ndir() / 3, (2 * b.ndir()) / 3] { let (_, c) = ps.dir(&b, d); n += c; }
        let s = t0.elapsed().as_secs_f64();
        println!("rate: level {level}, ndir {}, nrad {}, {n} points in {s:.3} s: {:.1} points a second a thread", b.ndir(), b.nrad(), n as f64 / s);
        return;
    }
    let level: i32 = a[1].parse().unwrap();
    let threads: usize = a.get(2).and_then(|s| s.parse().ok()).unwrap_or(2);
    let mut b = Beat2::new(Trig::Kernel);
    assert_eq!(b.world(0, 0, 0), 1);
    assert_eq!(b.level(level), 1);
    let ndir = b.ndir();
    let b = Arc::new(b);
    let parts = Arc::new(Mutex::new(vec![[0.0f64; 25]; ndir]));
    let next = Arc::new(Mutex::new(0usize));
    let t0 = std::time::Instant::now();
    let mut hs = vec![];
    for _ in 0..threads {
        let (b, parts, next) = (b.clone(), parts.clone(), next.clone());
        hs.push(std::thread::spawn(move || {
            let ps = Ps::new(1.0, 3, 0);
            loop {
                let d = { let mut g = next.lock().unwrap(); if *g >= ndir { break; } let d = *g; *g += 1; d };
                let (p, c) = ps.dir(&b, d);
                let mut row = [0.0f64; 25];
                row[..24].copy_from_slice(&p);
                row[24] = c as f64;
                parts.lock().unwrap()[d] = row;
            }
        }));
    }
    for h in hs { h.join().unwrap(); }
    let parts = parts.lock().unwrap();
    let (mut s, mut c) = ([0.0f64; 24], [0.0f64; 24]);
    let mut count = 0.0f64;
    for row in parts.iter() {
        count += row[24];
        for i in 0..24 {
            let p = row[i];
            let t = s[i] + p;
            if s[i].abs() >= p.abs() { c[i] += (s[i] - t) + p; } else { c[i] += (p - t) + s[i]; }
            s[i] = t;
        }
    }
    let tot: Vec<f64> = (0..24).map(|i| s[i] + c[i]).collect();
    let tp3 = (2.0 * std::f64::consts::PI).powi(3);
    let c0y = -(2.0 / 3.0) / (16.0 * std::f64::consts::PI * std::f64::consts::PI);
    let x: Vec<f64> = (0..3).map(|j| -(tot[j] / tp3 + c0y)).collect();
    let mean = (x[0] + x[1] + x[2]) / 3.0;
    println!("line E, level {level}: points {count}, directions {ndir}, threads {threads}, seconds {:.1}", t0.elapsed().as_secs_f64());
    println!("  PV parts {:.17e} {:.17e} {:.17e}; volume {:.10e}", tot[0], tot[1], tot[2], tot[3]);
    println!("  axes delta_f^Y {:.12e} {:.12e} {:.12e}; axis mean {:.12e} (hex {:016x})", x[0], x[1], x[2], mean, mean.to_bits());
    for f in [1.0f64, 3.0, 9.0] {
        println!("  beside, no branch: placement factor {f}/27: axis mean {:.12e}", mean * f / 27.0);
    }
    println!("DONE");
}

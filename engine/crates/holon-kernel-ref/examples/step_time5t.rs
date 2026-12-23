//! The referee's tick, timed for test C8 of S5t (`engine/kernel/briefs/CLOCK.md` B14): `live(p)`'s law, begin and
//! face on the referee's clock, 10,000 ticks not timed at `p` = 1 and 2 and 100 at `p` = 3, then as many timed
//! in one call of `c_tick`. `kernel/step_time5t.mjs` makes the same calls on the module; `gate5t.mjs` runs the
//! two in turn, each in a process of its own.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example step_time5t -- --p 2
//! ```

use holon_kernel_ref::water5::clock::Clock;
use holon_kernel_ref::water5t::{C3, WATER};

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("step_time5t: run with --release");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().collect();
    let p: i32 = match args.iter().position(|a| a == "--p") {
        Some(k) => args.get(k + 1).and_then(|v| v.parse().ok()).unwrap_or(0),
        None => 2,
    };
    if !(1..=3).contains(&p) {
        eprintln!("step_time5t: --p 1, 2 or 3");
        std::process::exit(2);
    }
    let mut c = Clock::new();
    assert_eq!(c.c_law(WATER[0], WATER[1], WATER[2], WATER[3], WATER[4], WATER[5]), 1);
    let u0 = c.c_u(273.0) + 6.0;
    let leaves = c.c_begin(C3[0], C3[1], C3[2], 11, p, 1.0 / 12.0, 0.5625, u0);
    assert!(leaves > 0, "c_begin refused ({})", c.c_why());
    let cold = c.c_u(263.0);
    assert_eq!(c.c_face(0, 1, cold), 0);
    let n: i64 = if p == 3 { 100 } else { 10_000 };
    c.c_tick(n);
    let t0 = std::time::Instant::now();
    let ticks = c.c_tick(n);
    let us = t0.elapsed().as_secs_f64() * 1e6 / n as f64;
    assert_eq!(ticks, 2 * n);
    println!("live({p}): {n} ticks timed after {n} not timed, {leaves} leaves, {} composites in the view", 27i64.pow(p as u32));
    println!("digest=0x{:016x}", c.c_digest());
    println!("tick_us={us:.4}");
    println!("composite_ns={:.3}", us * 1000.0 / 27f64.powi(p));
}

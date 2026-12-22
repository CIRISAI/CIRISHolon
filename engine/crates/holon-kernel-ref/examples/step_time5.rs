//! `WaterMd`'s step on the banked slab, timed as gate M10 times the kernel's `m_advance` (`kernel/gate5b.mjs`;
//! reported, gating nothing): the NVE run (`bath = None`) from `data/water_slab.txt`, 400 steps, then 16 batches
//! of 200 steps; the least and the median batch in microseconds a step. Run right after `node gate5b.mjs`, it
//! reads the kernel's original beside the kernel on the same machine in the same minute.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example step_time5
//! ```

use holon_render::tip3p::{WaterMd, DT, SLAB};
use std::time::Instant;

const WARM: usize = 400;
const BATCH: usize = 200;
const BATCHES: usize = 16;

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("step_time5: the step is timed under --release");
        std::process::exit(2);
    }
    let mut w = WaterMd::from_text(SLAB).expect("the slab parses");
    w.bath = None;
    for _ in 0..WARM {
        w.step(DT);
    }
    let mut us = Vec::with_capacity(BATCHES);
    for _ in 0..BATCHES {
        let t0 = Instant::now();
        for _ in 0..BATCH {
            w.step(DT);
        }
        us.push(t0.elapsed().as_secs_f64() * 1e6 / BATCH as f64);
    }
    us.sort_by(|a, b| a.partial_cmp(b).expect("a time"));
    let median = (us[BATCHES / 2 - 1] + us[BATCHES / 2]) / 2.0;
    println!("WaterMd us_per_step, NVE on the slab, {BATCHES} batches of {BATCH} steps after {WARM} steps: min {:.1} median {:.1}", us[0], median);
}

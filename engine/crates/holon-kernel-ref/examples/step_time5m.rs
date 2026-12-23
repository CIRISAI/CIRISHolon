//! `WaterMd`'s step on scene 6's 1,296 molecules, timed for gate L10 of S5m (`kernel/gate5m.mjs`;
//! `engine/SCAFFOLD.md` section 15.7; `kernel/SPEC_S5.md` Amendment 24): the record of L0 (b), which is
//! `WaterMd::from_sites` handed the scene's bits, with the bath off; 128 steps, as many as `mesh6(1)`'s first 16
//! frames, then 256 steps timed as one batch, as many as its frames 17 to 48; milliseconds a step.
//! `kernel/step_time5m.mjs` times the mesh module's steps of `mesh6(1)` over those frames; the gate runs the two
//! in turn, each in a process of its own.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example step_time5m
//! ```

use holon_kernel_ref::water5::*;
use holon_render::tip3p::{WaterMd, DT};
use std::time::Instant;

const WARM: usize = 128;
const STEPS: usize = 256;

fn run() -> (usize, f64) {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    let t = parse_table_wat(&text).expect("9a_table5.wat parses");
    let mut m = Mirror::new_mesh(&t);
    m.m_boot();
    assert_eq!(m.m_init_m(6, t.fnv1()), 1, "m_init_m(6, fnv1) on the mesh module");
    let n = m.m_n() as usize;
    let mut w = WaterMd::from_sites(m.m_side(), m.r5().to_vec(), m.v5().to_vec(), m.floor5(), m.ceil5());
    // Amendment 23 item 1: the record takes the scene's bits back and forms its forces on them
    w.r = m.r5().to_vec();
    w.forces();
    w.bath = None;
    drop(m);
    for _ in 0..WARM {
        w.step(DT);
    }
    let t0 = Instant::now();
    for _ in 0..STEPS {
        w.step(DT);
    }
    (n, t0.elapsed().as_secs_f64() * 1e3 / STEPS as f64)
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("step_time5m: the step is timed under --release");
        std::process::exit(2);
    }
    let (n, ms) = std::thread::Builder::new().stack_size(256 << 20).spawn(run).expect("spawn").join().expect("the run");
    println!("WaterMd ms_per_step={ms:.4} on scene 6 ({n} molecules), the bath off, over {STEPS} steps after {WARM}");
}

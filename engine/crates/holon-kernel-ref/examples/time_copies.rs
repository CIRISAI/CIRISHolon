//! G-C7's referee side (`kernel/SPEC_COPIES.md` section 9): `Copies` running the scene's call stream natively,
//! forward to frame 9, five runs; prints each run's microseconds a frame (the nine-frame total over nine) and the
//! median. usage: cargo run --release -p holon-kernel-ref --example time_copies

use holon_kernel_ref::copies::Copies;
use std::time::Instant;

fn main() {
    let mut per = Vec::new();
    for _ in 0..5 {
        let mut c = Copies::new();
        c.cp_init(1);
        let t0 = Instant::now();
        for f in 0..9 {
            if f == 3 {
                c.cp_set_read(0, 0.5);
            }
            if f == 6 {
                c.cp_set_read(1, 0.5);
            }
            c.cp_frame(1);
        }
        per.push(t0.elapsed().as_secs_f64() * 1e6 / 9.0);
    }
    let runs: Vec<String> = per.iter().map(|x| format!("{x:.1}")).collect();
    per.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("G-C7 referee runs_us_per_frame={} median_us_per_frame={:.1}", runs.join(","), per[2]);
}

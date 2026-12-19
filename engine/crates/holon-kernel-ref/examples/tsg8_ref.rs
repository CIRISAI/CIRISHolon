//! SPEC_TS TSG8, the instrument's half (reported, decides nothing): the frozen `sector_walk`, kind 0, on the capacity table
//! (`cap_tau384`, 691,200 frames), one thread, at an off-grid point; nanoseconds per frame-step, best of `reps` after one warm-up.
//! usage: tsg8_ref <tables_dir> [reps]
use holon_kernel_ref::two_sector_scripts::Table;
use ts_baryo::two_sector::{sector_walk, Ticks};
use ts_baryo::walk::Order;

fn main() {
    let dir = std::env::args().nth(1).expect("usage: tsg8_ref <tables_dir> [reps]");
    let reps: usize = std::env::args().nth(2).map(|s| s.parse().unwrap()).unwrap_or(20);
    let t = Table::load(&dir, "cap_tau384");
    let tk = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: t.h.clone(), decays: t.decays };
    let m = tk.h.len();
    let (p, kappa) = (0.4, 1.3);
    let mut sink = sector_walk(&tk, p, kappa, Order::ER, true, true).excess_trace;
    let mut best = f64::INFINITY;
    for _ in 0..reps {
        let t0 = std::time::Instant::now();
        sink += sector_walk(&tk, p, kappa, Order::ER, true, true).excess_trace;
        best = best.min(t0.elapsed().as_secs_f64());
    }
    println!("TSG8 instrument: sector_walk kind 0 ER on cap_tau384 (m = {}), best of {}: {:.3} ms, {:.2} ns per frame-step (sink {:e})", m, reps, best * 1e3, best * 1e9 / m as f64, sink);
}

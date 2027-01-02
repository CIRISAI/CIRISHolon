//! JOIN-RATE-2's gate G-FE(i), looked at point by point: `f(G) = fe_full(G) / G` by the instrument at a named level, or by
//! the referee's separate rule (`ref`; `old` is its rule before amendment 4). One line a value, so several can run side by side. It reads
//! no line of the stake's read.
//! usage: join_rate2_slopes inst <G> <level> [threads] | ref <G> <order> <levels> [threads] | old <G> <order> <levels> [threads]
use holon_unify::join_rate2::{counters_take, fe_full, fe_point_flt, FeFault, OUTER};
use holon_unify::join_rate2_gl::{fe_gl, nested_gl, Rule};
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let g: f64 = a[2].parse().unwrap();
    let n = |i: usize, d: usize| a.get(i).map_or(d, |s| s.parse().unwrap());
    let t = std::time::Instant::now();
    if a[1] == "inst" {
        *OUTER.lock().unwrap() = (n(3, 4) as u32, n(4, 4));
        let _ = counters_take();
        let v = fe_full(g, &FeFault::default(), false);
        let (p, b, z, _) = counters_take();
        println!("inst G = {g:e} level {}: f = {:.10e}  panels {p}  budget hits {b}  zeroed {z}  seconds {:.0}", n(3, 4), v / g, t.elapsed().as_secs_f64());
    } else {
        let (o, l) = (n(3, 16), n(4, 10));
        let f = move |s: f64, p: f64, kk: f64, k0: f64| fe_point_flt(g, s, p, kk, k0, &FeFault::default());
        let r = Rule { order: o, levels: l };
        let v = if a[1] == "old" { nested_gl(1.0, &f, r, Some(g), n(5, 4)) } else { fe_gl(g, &FeFault::default(), r, n(5, 4)) };
        println!("{} G = {g:e} order {o} levels {l}: f = {:.10e}  seconds {:.0}", a[1], v / g, t.elapsed().as_secs_f64());
    }
}

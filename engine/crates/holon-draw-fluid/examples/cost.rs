//! What a picture costs, part by part, on a leaning, rippled pool: `cargo run --release --example cost -- [cells a side]`.
use holon_draw_fluid::shape::{pieces, splat, Field};
use holon_draw_fluid::{Fluid, LANES, LIQUID, WARMTH};
use std::time::Instant;

fn main() {
    let n: usize = std::env::args().nth(1).and_then(|s| s.parse().ok()).unwrap_or(15);
    let nc = n * n * n;
    let mut f = Fluid::new(n, 100.0);
    for c in 0..nc {
        let (x, y, z) = ((c % n) as f32, ((c / n) % n) as f32, (c / (n * n)) as f32);
        let s = (0.62 * n as f32 + 0.25 * (x - 0.5 * n as f32) + 0.1 * y.sin() - z).clamp(0.0, 1.0);
        f.next[LIQUID * nc + c] = s;
        f.next[WARMTH * nc + c] = if s > 0.0 { 300.0 } else { 0.0 };
    }
    f.put(0.0, 0.0);
    let time = |what: &str, mut g: Box<dyn FnMut() + '_>| {
        let mut ms: Vec<f64> = (0..200).map(|_| { let t = Instant::now(); g(); t.elapsed().as_secs_f64() * 1e3 }).collect();
        ms.sort_by(f64::total_cmp);
        println!("{what}: {:.3} ms", ms[100]);
    };
    let share: Vec<f32> = f.next[..nc].to_vec();
    let (mut index, mut out, mut field) = (Vec::new(), Vec::new(), Field::default());
    time("the planes", Box::new(|| pieces(&share, n, |_| [0.0; 3], None, &mut index, &mut out)));
    println!("  {} planes", out.len());
    time("their sums", Box::new(|| splat(&out, 2.0 * n as f32 / 63.0, &mut field)));
    time("the cells between two states", Box::new(|| { f.cells_at(0.0); }));
    time("the whole picture", Box::new(|| { f.draw_now(false); }));
    println!("{} numbers a cell, {nc} cells", LANES);
}

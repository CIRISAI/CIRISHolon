//! What a picture costs, part by part, on a leaning, rippled pool: with nothing white in it, and with mist and thrown
//! water over it, bubbles in it and froth on it. `cargo run --release --example cost -- [cells a side]`.
use holon_draw_fluid::shape::{pieces, splat, Field};
use holon_draw_fluid::{lies, Fluid, BUBBLES, FROTH, LANES, LIES, LIQUID, MIST, THROWN, WARMTH};
use std::time::Instant;

/// The middle one of 200 runs, in ms.
fn time(what: &str, mut run: impl FnMut()) {
    let mut once = || {
        let t = Instant::now();
        run();
        t.elapsed().as_secs_f64() * 1e3
    };
    let mut ms: Vec<f64> = (0..200).map(|_| once()).collect();
    ms.sort_by(f64::total_cmp);
    println!("{what}: {:.3} ms", ms[100]);
}

fn main() {
    let n: usize = std::env::args().nth(1).and_then(|s| s.parse().ok()).unwrap_or(15);
    let nc = n * n * n;
    // the pool at two times, a quarter of a cell apart
    let pool = |white: bool| {
        let mut f = Fluid::new(n, 1580.0 / n as f32);
        for t in 0..2 {
            for c in 0..nc {
                let (x, y, z) = ((c % n) as f32, ((c / n) % n) as f32, (c / (n * n)) as f32);
                let up = 0.62 * n as f32 + 0.25 * (x - 0.5 * n as f32) + 0.1 * y.sin() + 0.25 * t as f32 - z;
                let s = up.clamp(0.0, 1.0);
                f.next[LIQUID * nc + c] = s;
                f.next[WARMTH * nc + c] = if s > 0.0 { 300.0 } else { 0.0 };
                f.next[LIES * nc + c] = lies(s > 0.0 && s < 1.0, 0);
                if white {
                    f.next[MIST * nc + c] = if s == 0.0 { 0.3 } else { 0.0 };
                    f.next[THROWN * nc + c] = if s == 0.0 { 0.2 } else { 0.0 };
                    f.next[FROTH * nc + c] = 1.0 + 0.5 * x.sin();
                    f.next[BUBBLES * nc + c] = if s == 1.0 { 0.4 } else { 0.0 };
                }
            }
            f.put(t as f64, 0.0);
        }
        f
    };
    let (mut clear, mut white) = (pool(false), pool(true));
    let share: Vec<f32> = clear.next[..nc].to_vec();
    let (mut index, mut out, mut field) = (Vec::new(), Vec::new(), Field::default());
    println!("{n} cells a side, {nc} cells of {LANES} numbers");
    time("the planes", || pieces(&share, n, |_| [0.0; 3], None, &mut index, &mut out));
    println!("  {} planes", out.len());
    time("their sums", || splat(&out, 2.0 * n as f32 / 63.0, &mut field));
    time("the cells between two states", || { clear.cells_at(0.5); });
    time("the whole picture, nothing in it white", || { clear.cells_at(0.5); clear.draw(false); });
    time("the whole picture, its steam, water and froth white", || { white.cells_at(0.5); white.draw(false); });
}

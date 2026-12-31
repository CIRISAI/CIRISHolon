//! A script: one call a line, its name and its numbers. The gate runs the same lines on the kernel.
use crate::state::*;

/// Runs one line. `None`: no such call.
pub fn run(w: &mut Option<Splash>, line: &str) -> Option<f64> {
    let mut it = line.split_whitespace(); let name = it.next()?; let a: Vec<f32> = it.map(|s| s.parse::<f32>().unwrap_or(f32::NAN)).collect(); let g = |i: usize| a.get(i).copied().unwrap_or(0.); let i = |k: usize| g(k) as i32; let b = |k: usize| u8::try_from(i(k)).unwrap(); let p = |k: usize| [g(k), g(k + 1), g(k + 2)];
    if name == "begin" { *w = Splash::new(i(0) as usize, i(1) as usize, i(2) as usize, i(3), i(4)); return Some(w.is_some() as i32 as f64); }
    let s = w.as_mut()?;
    Some(match name {
        "law" => { s.set_law(i(0) as usize, g(1)); 0. }
        "stuff" => { s.set_stuff(i(0) as usize, i(1) as usize, g(2)); 0. }
        "pull" => { s.set_pull([g(0), g(1), g(2), g(3)], g(4)); 0. }
        "world" => { if s.world.len() >= WMAX { return Some(-1.); } s.world.push(Part { kind: i(0), a: p(1), b: p(4), r: g(7) }); s.world.len() as f64 }
        "lay" => { s.lay(); 0. }
        "part" => { s.set_part(i(0) as usize, i(1) as usize, Part { kind: i(2), a: p(3), b: p(6), r: g(9) }); 0. }
        "fill" => s.fill(b(0), b(1), g(2), g(3)) as f64,
        "put" => s.put(b(0), b(1), p(2), p(5), g(8)) as f64,
        "anchor" => { s.anchor(i(0) as usize, i(1)); 0. }
        "thing" => s.thing(i(0), g(1), g(2), g(3), p(4), g(7), g(8), g(9), p(10), p(13)) as f64,
        "heat" => { s.warm_thing(i(0) as usize, g(1), g(2), g(3)); 0. }
        "turn" => { s.turn_thing(i(0) as usize, [g(1), g(2), g(3), g(4)]); 0. }
        "drive" => { s.drive(i(0) as usize, i(1), p(2), p(5)); 0. }
        "lose" => { s.drop_thing(i(0) as usize); 0. }
        "shove" => { s.shove(i(0) as usize, p(1), p(4)); 0. }
        "tool" => { s.tool(i(0) as usize, p(1), g(4), g(5), g(6), g(7), i(8)); 0. }
        "pour" => s.pour(i(0), p(1), g(4), p(5), g(8)) as f64,
        "drain" => s.drain(i(0), p(1), g(4)) as f64,
        "free" => s.free_label() as f64,
        "step" => { s.step(g(0)); 0. }
        _ => return None,
    })
}

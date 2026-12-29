//! Numbers about the water that the referee gives: `probe still|arch|curl ...`.
use holon_splash_ref::{script, *};
fn load(path: &str, mut each: impl FnMut(&mut Splash, &str)) { let t = std::fs::read_to_string(path).unwrap(); let mut s = None; for l in t.lines() { let l = l.split('#').next().unwrap().trim(); if l.is_empty() || l.starts_with("cam") { continue; } if l == "shot" || l == "say" { each(s.as_mut().unwrap(), l); continue; } if let Some(k) = l.strip_prefix("go ") { for _ in 0..k.trim().parse::<f32>().unwrap() as usize { let w: &mut Splash = s.as_mut().unwrap(); w.step(1. / 60.); each(w, "step"); } } else { script::run(&mut s, l).expect(l); } } }
fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "still" => load(&a[2], |s, l| if l == "shot" { let mut h = [0; 8]; let mut far = vec![]; for i in 0..s.n { let v = len(v3(s.pv[i])); let k = [0.05f32, 0.2, 0.5, 1., 2., 5., 10.].iter().position(|&q| v < q).unwrap_or(7); h[k] += 1; if v > 2. && far.len() < 6 { far.push(format!("({:.2} {:.2} {:.2} v {:.1} {:.1} {:.1} fill {:.2})", s.px[i][0], s.px[i][1], s.px[i][2], s.pv[i][0], s.pv[i][1], s.pv[i][2], s.pv[i][3])); } } println!("t {:.2} speeds <.05 .2 .5 1 2 5 10 more: {:?} {}", s.t, h, far.join(" ")); }),
        // the most water that hangs over air over water, in columns
        "curl" => { let mut best = 0; load(&a[2], |s, l| if l == "step" { let (nx, sz) = (s.nx, s.sz); let mut n = 0; let mut at = (0, 0, 0); for j in 2..s.ny - 2 { for i in 2..nx - 2 { let mut state = 0; for k in 2..s.nz - 2 { let v = s.cc[i + nx * j + sz * k]; let w = v[0] > 0.6 * v[2] && v[2] > 0.5; let air = v[0] < 0.1; match state { 0 if w => state = 1, 1 if air => state = 2, 2 if w => { state = 3; n += 1; at = (i, j, k); } _ => {} } } } } if n > best { best = n; println!("t {:.2}: {} columns hang over, one at {:?}", s.t, n, at); } }); }
        _ => {}
    }
}

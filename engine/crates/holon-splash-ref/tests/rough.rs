//! Rough play: worlds and calls by a die, far harder than a player can be. Nothing leaves the world, loses heat, stops
//! being a number or traps. A thing that is free flies at 300 cells a second at most and turns at 60 a second, and so does
//! a piece of ice, once the pull is on them; loose water flies at 300 at most where it has been carried. The fastest there
//! is: a parcel at the rim of a piece that does both. `cargo test --release -p holon-splash-ref --test rough`
use holon_splash_ref::*;
const DT: f32 = 1. / 60.;
struct Die(u64);
impl Die { fn u(&mut self) -> f32 { self.0 ^= self.0 << 13; self.0 ^= self.0 >> 7; self.0 ^= self.0 << 17; (self.0 >> 40) as f32 / 16_777_216. } fn r(&mut self, a: f32, b: f32) -> f32 { a + (b - a) * self.u() } fn n(&mut self, k: usize) -> usize { ((self.u() * k as f32) as usize).min(k - 1) } }
fn world(d: &mut Die) -> Splash {
    let n = [4 * (4 + d.n(8)), 14 + d.n(26), 14 + d.n(26)]; let closed = if d.n(3) == 0 { d.n(64) as i32 } else { 63 }; let mut s = Splash::new(n[0], n[1], n[2], closed, if d.n(2) == 0 { 4 } else { 8 }).unwrap(); s.rng = 1 + d.n(1 << 20) as u32; let f = [n[0] as f32, n[1] as f32, n[2] as f32];
    match d.n(4) { 0 => s.set_pull([f[0] / 2., f[1] / 2., f[2] / 2., d.r(4., 9.)], d.r(10., 90.)), 1 => { let a = d.r(-60., 60.); s.set_pull([a, d.r(-60., 60.), d.r(-120., 30.), 0.], 0.) } _ => {} }
    for _ in 0..d.n(4) { let a = [d.r(2., f[0]), d.r(2., f[1]), d.r(0., f[2] * 0.6)]; let k = d.n(3) as i32; let b = if k == 2 { [0., 0., 1.] } else { [d.r(1.5, 5.), d.r(1.5, 5.), d.r(1.5, 5.)] }; s.world.push(Part { a: if k == 2 { [a[0], a[1], 2.5] } else { a }, kind: k, b, r: if k == 0 { d.r(1.5, 5.) } else { d.r(0., 1.2) } }); }
    s.lay(); let mut things = 0; for _ in 0..d.n(9) { let (r, rho) = (d.r(0.6, 3.2), [0.05f32, 0.3, 0.9, 2.7, 8.9, 19.3][d.n(6)]); let m = 4.19 * r * r * r * rho; let x = [d.r(4., f[0] - 4.), d.r(4., f[1] - 4.), d.r(4., f[2] - 4.)]; let shape = d.n(2) as i32; let b = s.thing(shape, r, if shape == 0 { 1. } else { 1.75 }, m, [0.4 * m * r * r; 3], 50. * r * r, d.r(0., 0.9), d.r(0., 0.9), x, [d.r(-90., 90.), d.r(-90., 90.), d.r(-90., 90.)]); if b > 0 { things += 1; let t = [77., 250., 300., 900., 1600.][d.n(5)]; if d.n(4) != 0 { s.warm_thing(b as usize, m * 8. * 500. * HU, t, d.r(0., 1e5)); } } } let _ = things;
    for _ in 0..d.n(3) { s.set_part(SMAX - 1, 0, Part { a: [d.r(4., f[0] - 4.), d.r(4., f[1] - 4.), d.r(4., f[2] - 4.)], kind: d.n(2) as i32, b: [d.r(1., 7.), d.r(1., 7.), d.r(1., 7.)], r: d.r(0.3, 1.) * 4. }); let l = s.free_label() as u8; let k = s.fill(ICE, l, d.r(120., 273.), 0.); if d.n(3) == 0 && k > 0 { s.anchor(l as usize, 1); } }
    s.set_part(SMAX - 1, 0, Part { a: [64., 64., 2. + f[2] * d.r(0.1, 0.55)], kind: 1, b: [64., 64., f[2] * d.r(0.1, 0.6)], r: 0. }); s.fill(WATER, 0, d.r(274., 372.), 0.3); s
}
fn play(seed: u64, steps: usize) -> (usize, f64, i32) {
    let mut d = Die(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1); for _ in 0..8 { d.u(); } let mut s = world(&mut d); let f = [s.nx as f32, s.ny as f32, s.nz as f32]; let mut slow = 0;
    for t in 0..steps {
        match d.n(13) {
            0 => { let b = 1 + d.n(ICE0 - 1); s.drive(b, 1, [d.r(-300., 300.), d.r(-300., 300.), d.r(-300., 300.)], [d.r(-60., 60.), 0., d.r(-60., 60.)]); }
            1 => { let b = 1 + d.n(ICE0 - 1); s.drive(b, 0, [d.r(-300., 300.), d.r(-300., 300.), d.r(-300., 300.)], [d.r(-60., 60.); 3]); }
            2 => { let q = if d.n(2) == 0 { -d.r(1e5, 5e7) } else { d.r(1e5, 5e7) }; let l = if d.n(2) == 0 { 0 } else { (ICE0 + d.n(NMOV - ICE0)) as i32 }; s.tool(d.n(TMAX), [d.r(0., f[0]), d.r(0., f[1]), d.r(0., f[2])], d.r(0., 6.), q, d.r(20., 250.), d.r(300., 3000.), l); }
            3 => { s.pour(300, [d.r(2., f[0]), d.r(2., f[1]), d.r(2., f[2])], d.r(0.5, 3.), [d.r(-200., 200.), d.r(-200., 200.), d.r(-200., 200.)], d.r(274., 370.)); }
            4 => { s.drain(300, [d.r(2., f[0]), d.r(2., f[1]), d.r(2., f[2])], d.r(1., 5.)); }
            5 => { s.drop_thing(1 + d.n(ICE0 - 1)); }
            6 => { s.anchor(ICE0 + d.n(NMOV - ICE0), d.n(2) as i32); }
            7 => { let b = 1 + d.n(ICE0 - 1); if s.mv[b].on != 0 { let c = s.mv[b].w[3] * 8. * 500. * HU; s.warm_thing(b, c, d.r(20., 3000.), 1e5); } }
            9 => { let b = 1 + d.n(NMOV - 1); let m = 200. * d.u() * s.mv[b].w[3]; let p = s.mv[b].p; s.shove(b, [p[0] + d.r(-3., 3.), p[1] + d.r(-3., 3.), p[2] + d.r(-3., 3.)], [d.r(-m, m), d.r(-m, m), d.r(-m, m)]); }
            8 if d.n(6) == 0 => { let g = s.pull; if g[3] == 0. { s.set_pull([d.r(-120., 120.), d.r(-120., 120.), d.r(-120., 120.), 0.], 0.); } }
            _ => {}
        }
        for k in 0..STEPS { let was = if k == 14 && std::env::var("TRACE").is_ok() { Some(s.ph.clone()) } else { None }; s.call(k, DT); if s.owed() != 0 { if let Some(w) = was { let mut c = 0; for i in 0..s.n { if (s.ph[i] as i64 - w[i] as i64).abs() > 1 << 30 { c += 1; if c < 6 { let q = s.cell(s.px[i]); println!("parcel {i} kind {} label {}: {} to {}, cell {q} holds {} parcels at {} K and gives {}, near {:?}, tools {:?}", s.pk[i], s.pl[i], w[i], s.ph[i], s.cn[q], s.ts[q], s.hs[q], s.nm[q], s.tools); } } } for b in 1..ICE0 { let m = &s.mv[b]; if m.on != 0 { println!("thing {b} cap {} heat {} skin {} temp {}", m.cap, m.heat, m.s[0], Splash::thing_temp(m)); } } } panic!("seed {seed}, step {t}, call {k}: heat is off by {}; hot {} steam {}", s.owed(), s.hot, s.nsteam); }
            { let k = &s.books; assert_eq!(s.n as i64, k.n_put - k.n_lost - k.n_sky - k.n_drain, "seed {seed}, step {t}: a parcel is not in the books"); }
            // the bounds, where the referee sets them, to the three roundings of an f32 that set them
            let most = |v: [f32; 3], top: f32| len(v) <= top * (1. + 3. / 8_388_608.);
            if k == 0 { for (b, m) in s.mv.iter().enumerate().skip(1) { if m.on != 0 && m.fixed == 0 && m.root as usize == b { assert!(most(v3(m.v), 300.) && most(v3(m.w), 60.), "seed {seed}, step {t}: mover {b} flies at {:?} and turns at {:?}", m.v, m.w); } } }
            if k == 10 { for i in 0..s.n { if s.pk[i] == WATER || (s.pk[i] == ICE && s.pl[i] == 0) { assert!(most(v3(s.pv[i]), 300.), "seed {seed}, step {t}: parcel {i} flies at {:?}", s.pv[i]); } } }
        } for b in 1..ICE0 { let p = s.mv[b].p; if s.mv[b].on != 0 && (0..3).any(|a| p[a] < -20. || p[a] > f[a] + 20.) { s.drop_thing(b); } }
        slow = slow.max(s.it);
        for i in 0..s.n { let (x, v) = (s.px[i], s.pv[i]); assert!((0..3).all(|a| x[a] >= 2.009 && x[a] <= f[a] - 2.009) && (0. ..=3.).contains(&x[3]) && (0..3).all(|a| v[a].abs() <= 300. + 60. * 128.), "seed {seed}, step {t}: parcel {i} of kind {} at {x:?} with {v:?}", s.pk[i]); }
        for b in 1..NMOV { let m = &s.mv[b]; if m.on != 0 { assert!(m.p.iter().chain(&m.v).chain(&m.w).chain(&m.q).all(|q| q.is_finite()) && (0..3).all(|a| m.v[a].abs() < 2000. && m.w[a].abs() < 4000.), "seed {seed}, step {t}: mover {b} {m:?}"); } }
        for c in 0..s.nc { assert!(s.p[c].is_finite() && s.fu[c][0].is_finite() && s.fv[c][0].is_finite() && s.fw[c][0].is_finite(), "seed {seed}, step {t}: cell {c}"); }
    }
    (s.n, s.vmax as f64, slow)
}
#[test]
fn nothing_breaks_it() { let (from, count, steps) = (std::env::var("FROM").ok().and_then(|v| v.parse().ok()).unwrap_or(1u64), std::env::var("SEEDS").ok().and_then(|v| v.parse().ok()).unwrap_or(24u64), 150); let next = std::sync::atomic::AtomicU64::new(from); std::thread::scope(|t| { let h: Vec<_> = (0..3).map(|_| t.spawn(|| { loop { let k = next.fetch_add(1, std::sync::atomic::Ordering::Relaxed); if k >= from + count { break; } let r = play(k, steps); if std::env::var("SHOW").is_ok() { println!("seed {k}: {} parcels, fastest {:.0}, most rounds {}", r.0, r.1, r.2); } } })).collect(); for j in h { j.join().unwrap(); } }); }

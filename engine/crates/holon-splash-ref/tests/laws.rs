//! What the water of tier S8a has to do, in each test's own arithmetic (kernel/briefs/SPLASH.md, part 5).
//! `cargo test --release -p holon-splash-ref --test laws -- --nocapture`
use holon_splash_ref::*;
const DT: f32 = 1. / 60.;
const BALL: f32 = 4.188_790_2;

fn pool(n: [usize; 3], depth: f32) -> Splash { let mut s = Splash::new(n[0], n[1], n[2], 63, 8).unwrap(); s.lay(); s.set_part(SMAX - 1, 0, Part { a: [64., 64., 2. + depth / 2.], kind: 1, b: [64., 64., depth / 2.], r: 0. }); s }
fn ball(s: &mut Splash, r: f32, rho: f32, x: [f32; 3]) -> usize { let m = BALL * r * r * r * rho; s.thing(0, r, 1., m, [0.4 * m * r * r; 3], 1e6, 0.3, 0.4, x, [0.; 3]) as usize }
fn crate_(s: &mut Splash, h: [f32; 3], rho: f32, x: [f32; 3]) -> usize { let k = s.world.len(); let _ = k; s.set_part(6, 0, Part { a: [0.; 3], kind: 1, b: h, r: 0.1 }); let m = 8. * h[0] * h[1] * h[2] * rho; let i = |a: f32, b: f32| m * (a * a + b * b) / 3.; s.thing(6, 1., len(h), m, [i(h[1], h[2]), i(h[0], h[2]), i(h[0], h[1])], 1e6, 0.3, 0.4, x, [0.; 3]) as usize }
/// How deep a ball of radius `r` and density `rho` lies in water, by bisection of its cap's volume.
fn cap_depth(r: f32, rho: f32) -> f32 { let (mut a, mut b) = (0., 2. * r); for _ in 0..50 { let h = 0.5 * (a + b); if h * h * (3. * r - h) / (4. * r * r * r) < rho { a = h } else { b = h } } a }
/// The mean depth of the underside of thing `b` under the level its own volume and the water's give.
fn depth(s: &mut Splash, b: usize, under: f32, floor: f32, swell: f32, settle: usize, look: usize) -> f32 { for _ in 0..settle { s.step(DT); } let mut z = 0f64; for _ in 0..look { s.step(DT); z += s.mv[b].p[2] as f64; } let level = 2. + (s.n as f32 / 8. * swell + s.mv[b].w[3]) / floor; level - (z / look as f64) as f32 + under }

#[test]
fn a_things_lie_as_deep_as_archimedes_says() {
    let mut worst = 0f32; let jobs: Vec<_> = [(3f32, 0.24f32), (3., 0.5), (3., 0.7), (3., 0.917), (1.5, 0.5)].into_iter().map(|(r, rho)| std::thread::spawn(move || { let want = cap_depth(r, rho); let mut s = pool([24, 24, 28], 12.); let b = ball(&mut s, r, rho, [12.2, 11.9, 14. - want + r + 0.3]); s.fill(WATER, 0, 293., 0.3); (r, rho, want, depth(&mut s, b, r, 400., 1.0011, 300, 200)) })).collect();
    for j in jobs { let (r, rho, want, got) = j.join().unwrap(); println!("ball {r} of density {rho}: {got:.2} cells deep, Archimedes {want:.2}"); worst = worst.max((got - want).abs()); }
    for (h, rho) in [([3f32, 3., 2.], 0.3f32), ([3., 3., 2.], 0.6), ([3., 3., 2.], 0.917)] { let want = 2. * h[2] * rho; let mut s = pool([24, 24, 28], 12.); let b = crate_(&mut s, h, rho, [12.2, 11.9, 14. - want + h[2] + 0.3]); s.fill(WATER, 0, 293., 0.3); let got = depth(&mut s, b, h[2], 400., 1.0011, 300, 200); println!("crate {h:?} of density {rho}: {got:.2} cells deep, Archimedes {want:.2}"); worst = worst.max((got - want).abs()); }
    assert!(worst < 0.4, "off by {worst} cells");
}
#[test]
fn b_a_sunk_ball_carries_half_its_water_with_it() {
    for rho in [2.7f32, 8.9] { let mut s = pool([32, 32, 32], 26.); let b = ball(&mut s, 3., rho, [16., 16., 15.]); s.fill(WATER, 0, 293., 0.3); for _ in 0..3 { s.step(DT); } let a = s.mv[b].v[2] / (3. * DT); let want = -98. * (rho - 1.) / (rho + 0.5); println!("density {rho}: starts to fall at {a:.2}, theory {want:.2}"); assert!((a / want - 1.).abs() < 0.05); }
}
#[test]
fn c_still_water_is_still() { let mut s = pool([36, 28, 32], 13.); s.fill(WATER, 0, 293., 0.3); for _ in 0..180 { s.step(DT); } let top = (0..s.n).map(|i| len(v3(s.pv[i]))).fold(0f32, f32::max); println!("the fastest parcel: {top:.2} cells a second"); assert!(top < 1.5); assert_eq!(s.owed(), 0); }
#[test]
fn d_froth_carries_less() {
    let mut z = [0f32; 2]; for (k, air) in [0f32, 0.5].into_iter().enumerate() { let mut s = pool([24, 24, 34], 12.); s.law[law::CALM] = 0.; s.law[law::FROTH] = 0.; let b = ball(&mut s, 3., 0.5, [12.2, 11.9, 14.5 + 6. * air]); s.fill(WATER, 0, 293., 0.3); for p in s.px.iter_mut() { p[3] = air; } let rho = 0.5 * (1.0 + air); let got = depth(&mut s, b, 3., 400., 1.0011 + air, 300, 200) + s.mv[b].w[3] * air / 400.; println!("water with {air} of air: {got:.2} cells deep, Archimedes {:.2}", cap_depth(3., rho)); assert!((got - cap_depth(3., rho)).abs() < 0.5); z[k] = got; }
    assert!(z[1] > z[0] + 0.8);
}
#[test]
fn e_the_flow_through_every_cell_is_zero() {
    let mut s = pool([32, 28, 32], 12.); let b = ball(&mut s, 3., 8.9, [16., 14., 19.]); s.mv[b].v[2] = -50.; s.fill(WATER, 0, 293., 0.3); let mut worst = 0f64; for f in 0..60 { for k in 0..7 { s.call(k, DT); }
        let (nx, sz) = (s.nx, s.sz); let mut r = vec![0f64; s.nc]; for c in sz..s.nc - sz { if s.ty[c] == 1 { let q = |o: f32, u: [f32; 2]| o as f64 * u[0] as f64; r[c] = q(s.su[c + 1], s.fu[c + 1]) - q(s.su[c], s.fu[c]) + q(s.sv[c + nx], s.fv[c + nx]) - q(s.sv[c], s.fv[c]) + q(s.sw[c + sz], s.fw[c + sz]) - q(s.sw[c], s.fw[c]); } }
        for j in 0..s.jv.len() { let v = s.jv[j]; let m = &s.mv[s.ji[j][2] as usize]; let u: f64 = (0..3).map(|l| v[l] as f64 * m.v[l] as f64 + v[4 + l] as f64 * m.w[l] as f64).sum(); r[s.ji[j][0] as usize] -= u; r[s.ji[j][1] as usize] += u; }
        let mut e = 0f64; for c in 1..s.nc { if s.ty[c] == 1 { e += r[c] * r[c]; } } if f > 2 { worst = worst.max((e / s.cells as f64).sqrt()); } for k in 7..STEPS { s.call(k, DT); } }
    println!("what is left over in a cell, at worst: {worst:.4} cells a second (the solve stops at {})", s.law[law::TOL]); assert!(worst < 2. * s.law[law::TOL] as f64);
}
#[test]
fn f_heat_and_parcels_are_counted() {
    let mut s = pool([32, 28, 40], 12.); let lay = |s: &mut Splash, z: f32| { s.set_part(SMAX - 1, 0, Part { a: [22., 14., z], kind: 1, b: [4., 4., 3.], r: 0.5 }); s.fill(ICE, 40, 250., 0.) }; lay(&mut s, 13.); s.set_part(SMAX - 1, 0, Part { a: [64., 64., 8.], kind: 1, b: [64., 64., 6.], r: 0. }); s.fill(WATER, 0, 300., 0.3);
    let b = ball(&mut s, 2.5, 8.9, [10., 14., 20.]); s.mv[b].s[0] = 500.; s.warm_thing(b, s.mv[b].w[3] * 8. * 500. * HU, 1400., 1e5); s.tool(0, [24., 8., 13.], 2.5, -4e6, 240., 240., 41);
    for f in 0..240 { if f % 3 == 0 { s.pour(20, [6., 6., 30.], 1.5, [0., 0., -20.], 340.); s.drain(10, [28., 24., 3.], 3.); } for k in 0..STEPS { s.call(k, DT); let b = &s.books; assert_eq!((s.owed(), s.n as i64), (0, b.n_put - b.n_lost - b.n_sky - b.n_drain), "after call {k} of step {f}"); } }
    println!("ice {}, steam {}, poured {}, drained {}, gone to the sky {}, all heat counted", s.nice, s.nsteam, s.books.n_put, s.books.n_drain, s.books.n_sky); assert!(s.nsteam > 0 && s.books.n_drain > 100 && s.nice > 1000);
}
#[test]
fn g_a_wave_over_a_reef_curls_and_breaks() {
    let mut s = Splash::new(100, 12, 36, 63, 8).unwrap(); let (up, x0, ramp) = (11f32, 34f32, 12f32); s.world.push(Part { a: [(x0 + ramp + 100.) / 2. + 2., 6., 2. + up / 2. - 5.], kind: 1, b: [(66. - ramp) / 2. + 2., 12., up / 2. + 5.], r: 0.3 }); for i in 0..6 { let (a, h) = (x0 + ramp * i as f32 / 6., up * (i as f32 + 0.5) / 6.); s.world.push(Part { a: [(a + 100.) / 2. + 2., 6., 2. + h / 2. - 5.], kind: 1, b: [(100. - a) / 2. + 2., 12., h / 2. + 5.], r: 0.8 }); }
    s.lay(); let w = crate_(&mut s, [1.5, 12., 36.], 1., [2., 6., 20.]); s.drive(w, 1, [0.; 3], [0.; 3]); s.set_part(SMAX - 1, 0, Part { a: [64., 64., 9.], kind: 1, b: [64., 64., 7.], r: 0. }); s.fill(WATER, 0, 293., 0.3);
    let mut best = 0; let mut froth = 0f32; for f in 0..170 { let u = if f < 78 { let q = (std::f32::consts::PI * (f as f32 + 0.5) / 78.).sin(); 17. / 1.3 * 2. * q * q } else { 0. }; s.drive(w, 1, [u, 0., 0.], [0.; 3]); s.step(DT); let mut n = 0; for j in 2..10 { for i in 40..90 { let mut st = 0; for k in 2..34 { let v = s.cc[i + s.nx * j + s.sz * k]; let (wet, air) = (v[0] > 0.6 * v[2] && v[2] > 0.5, v[0] < 0.1); if (st == 0 || st == 2) && wet { st += 1; } else if st == 1 && air { st = 2; } } if st == 3 { n += 1; } } } best = best.max(n); froth = froth.max(s.px.iter().map(|p| p[3]).fold(0., f32::max)); }
    println!("{best} columns with water over air over water at once; the most froth in a parcel {froth:.2}"); assert!(best >= 10 && froth > 0.2);
}
#[test]
fn h_ice_floats_breaks_melts_and_lifts() {
    // floats
    let mut s = pool([28, 28, 30], 12.); s.set_part(SMAX - 1, 0, Part { a: [14., 14., 12.], kind: 1, b: [5., 5., 3.], r: 0. }); let k = s.fill(ICE, 40, 260., 0.); s.set_part(SMAX - 1, 0, Part { a: [64., 64., 8.], kind: 1, b: [64., 64., 6.], r: 0. }); for l in [law::UC, law::MIX, law::UA] { s.law[l] = 0.; } s.fill(WATER, 0, 275., 0.3); for _ in 0..300 { s.step(DT); } let mut z = 0f64; for _ in 0..120 { s.step(DT); z += s.mv[40].p[2] as f64 / 120.; } let level = 2. + (s.n as f32 / 8.) / 576.; let got = level - z as f32 + 3.; println!("a block of ice 6 high of {k} parcels lies {got:.2} cells deep, Archimedes {:.2}", 6. / 1.0905); assert!((got - 6. / 1.0905).abs() < 0.5);
    // breaks
    let mut s = Splash::new(44, 32, 40, 63, 8).unwrap(); s.lay(); s.set_part(SMAX - 1, 0, Part { a: [24., 16., 14.], kind: 1, b: [3., 3., 12.], r: 0.5 }); s.fill(ICE, 40, 260., 0.); s.anchor(40, 1); let b = ball(&mut s, 2.4, 7.8, [6., 16., 18.]); s.mv[b].v[0] = 150.; for _ in 0..90 { s.step(DT); } let p = s.mv[ICE0..].iter().filter(|m| m.on != 0).count(); println!("a hard ball breaks an ice pillar into {p} pieces in {} blows", s.books.n_crack); assert!(p >= 4 && s.books.n_crack >= 1);
    // lifts a nickel ball that a cold wand freezes in
    let mut s = pool([32, 32, 30], 12.); let b = ball(&mut s, 1.1, 8.9, [16., 16., 5.]); s.mv[b].s[0] = 98.; s.warm_thing(b, s.mv[b].w[3] * 8. * 444. * HU, 270., 0.); s.fill(WATER, 0, 276., 0.3); for f in 0..240 { let a = f as f32 / 6.; s.tool(0, [16. + 2.4 * a.cos(), 16. + 2.4 * a.sin(), 5. + (f % 60) as f32 / 15.], 3., -4e6, 240., 240., 40); s.step(DT); } s.tools[0] = Tool::default(); for _ in 0..180 { s.step(DT); } println!("a nickel ball in {} parcels of ice lies {:.1} cells over the floor", s.mv[40].np, s.mv[b].p[2] - 2.); assert!(s.mv[b].root == 40 && s.mv[b].p[2] > 5.);
}
#[test]
fn i_the_same_calls_give_the_same_bits() { let run = |seed: u32| { let mut s = pool([24, 24, 28], 10.); s.rng = seed; let b = ball(&mut s, 2., 8.9, [12., 12., 20.]); s.mv[b].s[0] = 320.; s.warm_thing(b, s.mv[b].w[3] * 8. * 500. * HU, 1300., 0.); s.fill(WATER, 0, 300., 0.3); for _ in 0..90 { s.step(DT); } sha::sha256(&s.bytes()) }; let (a, b, c) = (run(7), run(7), run(8)); assert_eq!(a, b); assert_ne!(a, c); }
#[test]
fn j_a_push_is_kept() {
    // on a thing, and on a piece of ice with a thing frozen in: the whole gets the push and its turning, no more and no less
    // the push and the turning about the world's corner that a thing or a piece holds, and what of each an f32 can round off:
    // 16 times 2^-24 of the sum of the sizes. A parcel of ice turns as a cube half a cell wide, a sixth of its mass times 1/4
    let sums = |s: &Splash, l: usize| {
        let (mut p, mut t, mut off) = ([0f64; 3], [0f64; 3], [0f64; 2]); let f = |v: [f32; 4]| [v[0] as f64, v[1] as f64, v[2] as f64];
        let mut add = |m: f64, x: [f64; 3], v: [f64; 3], spin: [f64; 3]| {
            for a in 0..3 { p[a] += m * v[a]; t[a] += m * (x[(a + 1) % 3] * v[(a + 2) % 3] - x[(a + 2) % 3] * v[(a + 1) % 3]) + spin[a]; }
            let long = |a: [f64; 3]| (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]).sqrt(); let k = 16. / 16_777_216. * m * long(v); off[0] += k; off[1] += k * long(x);
        };
        if l >= ICE0 { let w = f(s.mv[l].w); for i in 0..s.n { if s.pl[i] as usize == l { add(0.125, f(s.px[i]), f(s.pv[i]), w.map(|w| 0.125 / 4. / 6. * w)); } } }
        for m in &s.mv[1..ICE0] { if m.on != 0 && m.root as usize == l { let w = f(m.w); add(m.w[3] as f64, f(m.p), f(m.v), [m.ib[0] as f64 * w[0], m.ib[1] as f64 * w[1], m.ib[2] as f64 * w[2]]); } }
        (p, t, off)
    };
    for ice in [false, true] {
        let mut s = Splash::new(32, 32, 32, 63, 8).unwrap(); s.set_pull([0.; 4], 0.); s.lay(); let b = ball(&mut s, 1.5, 8.9, [16.5, 16., 16.]); if ice { s.set_part(SMAX - 1, 0, Part { a: [16., 16., 16.], kind: 1, b: [6., 4., 3.], r: 0. }); s.fill(ICE, 40, 250., 0.); s.mv[b].root = 40; }
        let l = if ice { 40 } else { b }; s.call(0, DT); let (p, t, _) = sums(&s, l); let (x, j) = ([20f64, 15., 17.], [900f64, -500., 700.]); s.shove(b, [20., 15., 17.], [900., -500., 700.]); let (q, u, off) = sums(&s, l);
        let turn = [x[1] * j[2] - x[2] * j[1], x[2] * j[0] - x[0] * j[2], x[0] * j[1] - x[1] * j[0]]; let far = |a: [f64; 3], b: [f64; 3], want: [f64; 3]| (0..3).map(|k| (b[k] - a[k] - want[k]).abs()).fold(0., f64::max);
        let (push, turning) = (far(p, q, j), far(t, u, turn)); println!("{}: the push {j:?} is kept to {push:.5} of {:.5}, its turning {turn:?} to {turning:.4} of {:.4}", if ice { "a ball frozen into ice" } else { "a ball" }, off[0], off[1]);
        assert!(push < off[0], "push"); assert!(turning < off[1], "turning");
    }
}
#[test]
fn l_water_keeps_its_room_beside_a_slot() {
    // four walls like a pool's, and a wall that waves are made with a tenth of a cell off them: the cells in its corners are touched by cut ones only
    let mut s = Splash::new(28, 20, 22, 16, 8).unwrap(); for (a, b) in [([2.25f32, 10., 8.], [1.25f32, 8., 6.6]), ([25.75, 10., 8.], [1.25, 8., 6.6]), ([14., 2.25, 8.], [12., 1.25, 6.6]), ([14., 17.75, 8.], [12., 1.25, 6.6])] { s.world.push(Part { a, kind: 1, b, r: 0.3 }); } s.lay();
    let w = s.thing(13, 1., 200., 1e4, [1e6; 3], 1e6, 0.2, 0.2, [4.8, 10., 12.6], [0.; 3]) as usize; s.set_part(13, 0, Part { a: [0.; 3], kind: 1, b: [1.2, 6.4, 10.6], r: 0.1 }); s.drive(w, 1, [0.; 3], [0.; 3]); s.set_part(SMAX - 1, 0, Part { a: [14., 10., 6.5], kind: 1, b: [10.5, 6.5, 4.5], r: 0. }); let laid = s.fill(WATER, 0, 293., 0.3);
    let most = |s: &Splash| { let mut n = vec![0u32; s.nc]; for i in 0..s.n { let p = s.px[i]; n[p[0] as usize + 28 * (p[1] as usize + 20 * p[2] as usize)] += 1; } *n.iter().max().unwrap() }; let first = most(&s);
    for _ in 0..900 { s.step(DT); } let last = most(&s); println!("{laid} parcels: the fullest cell holds {first}, and {last} after 15 s"); assert!(s.n as i32 == laid && last <= 24, "water has gathered in a corner: {last} parcels in a cell");
}
#[test]
fn k_a_globe_of_water_swings_and_a_wave_runs_round_it() {
    let globe = |up: f32| { let mut s = Splash::new(56, 56, 56, 0, 8).unwrap(); s.set_pull([28., 28., 28., 14.], 98.); s.world.push(Part { a: [28.; 3], kind: 0, b: [0.; 3], r: 9. }); s.lay(); s.set_part(SMAX - 1, 0, Part { a: [28., 28., 28. + up], kind: 0, b: [0.; 3], r: 14. }); s.fill(WATER, 0, 293., 0.3); s };
    // laid 0.8 of a cell off the middle of the pull it swings to and fro: potential flow round a core that stands still, a = 14, b = 9, n = 1
    let swing = std::thread::spawn(move || { let mut s = globe(0.8); let (mut last, mut cross) = (1f64, vec![]); for f in 0..330 { let z = s.px[..s.n].iter().map(|p| p[2] as f64 - 28.).sum::<f64>() / s.n as f64; if (z > 0.) != (last > 0.) { cross.push((f as f64 - z / (z - last)) / 60.); } last = z; s.step(DT); }
        let q = (9f64 / 14.).powi(3); let want = std::f64::consts::TAU / (98. / 14. * 2. * (1. - q) / (2. + q)).sqrt(); (2. * (cross[cross.len() - 1] - cross[0]) / (cross.len() - 1) as f64, want) });
    // a cap of water let go on top of it: when is the sea highest at each 20 degrees from there, before the wave has come back?
    let mut s = globe(0.); for _ in 0..240 { s.step(DT); }
    let high = |s: &Splash| { let mut n = [0f64; 9]; for p in &s.px[..s.n] { let x = [p[0] as f64 - 28., p[1] as f64 - 28., p[2] as f64 - 28.]; let r = (x[0] * x[0] + x[1] * x[1] + x[2] * x[2]).sqrt(); n[(((x[2] / r).acos() / std::f64::consts::PI * 9.) as usize).min(8)] += 1.; } let edge = |b: usize| (b as f64 / 9. * std::f64::consts::PI).cos(); let mut h = [0f64; 9]; for b in 0..9 { h[b] = (3. * n[b] / 8. / (std::f64::consts::TAU * (edge(b) - edge(b + 1))) + 729.).cbrt(); } h };
    let rest = high(&s); s.set_part(SMAX - 1, 0, Part { a: [28., 28., 43.], kind: 0, b: [0.; 3], r: 5.5 }); s.fill(WATER, 0, 293., 0.3); let mut top = [(0f64, 0f64); 9]; for f in 0..150 { let h = high(&s); for b in 0..9 { if h[b] - rest[b] > top[b].0 { top[b] = (h[b] - rest[b], f as f64 / 60.); } } s.step(DT); }
    println!("the crest by the angle from the cap: {}", top[2..].iter().enumerate().map(|(b, t)| format!("{} deg {:.2} cells at {:.2} s", 20 * b + 50, t.0, t.1)).collect::<Vec<_>>().join(", "));
    for b in 3..8 { assert!(top[b].1 > top[b - 1].1, "the crest runs away from the cap"); } assert!(top[8].0 > 1.4 * top[4].0 && (2..8).all(|b| top[8].0 > top[b].0), "it meets itself at the far side"); assert_eq!(s.owed(), 0);
    let (got, want) = swing.join().unwrap(); println!("the globe's swing takes {got:.2} s, potential flow {want:.2}"); assert!((got / want - 1.).abs() < 0.05);
}

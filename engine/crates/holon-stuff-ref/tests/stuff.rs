//! The laws of the stuffs (`engine/kernel/briefs/STUFF.md`, §5): a thing is a piece of parcels of its stuff. It takes any
//! heat, floats or sinks by its weight, melts and sets, boils water, burns in air and not under water, and breaks. After
//! every step no heat is owed and every parcel is in the books. `cargo test --release -p holon-stuff-ref --test stuff -- --nocapture`
use holon_stuff_ref::*;
const DT: f32 = 1. / 60.;

fn pool(n: [usize; 3], depth: f32) -> Splash {
    let mut s = Splash::new(n[0], n[1], n[2], 63, 8).unwrap(); s.stuffs(); s.lay();
    if depth > 0. { s.set_part(SMAX - 1, 0, Part { a: [64., 64., 2. + depth / 2.], kind: 1, b: [64., 64., depth / 2.], r: 0. }); s.fill(WATER, 0, 293., 0.3); }
    s
}
/// A ball of a stuff as a piece: its name and its parcels.
fn ball(s: &mut Splash, name: &str, r: f32, x: [f32; 3], t: f32) -> (usize, i32) { let l = s.free_label(); s.set_part(SMAX - 1, 0, Part { a: x, kind: 0, b: [0.; 3], r }); let n = s.fill(kind_of(ICE, stuff_of(name)), l as u8, t, 0.); (l, n) }
fn block(s: &mut Splash, name: &str, h: [f32; 3], x: [f32; 3], t: f32) -> (usize, i32) { let l = s.free_label(); s.set_part(SMAX - 1, 0, Part { a: x, kind: 1, b: h, r: 0. }); let n = s.fill(kind_of(ICE, stuff_of(name)), l as u8, t, 0.); (l, n) }
/// The books: no heat owed, and every parcel laid is here or in a line of them.
fn books(s: &Splash) { let b = &s.books; assert_eq!(s.owed(), 0, "heat is owed at frame {}", s.frame); assert_eq!(s.n as i64, b.n_put - b.n_lost - b.n_sky - b.n_drain - b.n_burn, "parcels at frame {}", s.frame); }
fn run(s: &mut Splash, steps: usize) { for _ in 0..steps { s.step(DT); books(s); } }
fn count(s: &Splash, st: usize, state: u8) -> usize { (0..s.n).filter(|&i| s.pk[i] == kind_of(state, st)).count() }
fn cap_depth(r: f32, rho: f32) -> f32 { let (mut a, mut b) = (0., 2. * r); for _ in 0..50 { let h = 0.5 * (a + b); if h * h * (3. * r - h) / (4. * r * r * r) < rho { a = h } else { b = h } } a }

#[test]
fn a_every_stuff_takes_any_heat() {
    let s = pool([16, 16, 16], 0.); let mut worst = 0f32;
    for st in 0..=STUFFS.len() { let mut t = 20f32; while t <= 6000. { let h = s.enth(t, st); let back = s.temp(h, st); worst = worst.max((back - t).abs()); assert!((back - t).abs() < 0.5, "stuff {st} laid at {t} K reads {back} K"); t += 7.3; } }
    println!("a parcel of every stuff laid between 20 and 6,000 K reads its own heat back within {worst:.3} K");
    // the planted fault: S8a's unit of heat. A nickel parcel at 3,000 K then holds more than 32 bits do.
    let mut p = Splash::new(16, 16, 16, 63, 8).unwrap(); p.stuffs(); p.set_law(law::HEATU, 256.); let st = stuff_of("nickel"); assert!((p.temp(p.enth(3000., st), st) - 3000.).abs() > 100., "S8a's unit of heat holds a nickel parcel at 3,000 K");
}

#[test]
fn b_a_piece_floats_or_sinks_by_its_weight() {
    for (name, rho) in [("cork", 0.2f32), ("oak", 0.705), ("plastic", 0.95)] {
        let mut s = pool([28, 28, 32], 13.); let r = 2.6; let (l, n) = ball(&mut s, name, r, [14., 14., 17.], 293.); assert!(n > 400, "{name}: {n} parcels"); run(&mut s, 420);
        let mut z = 0f64; for _ in 0..120 { s.step(DT); z += s.mv[l].p[2] as f64; } let z = (z / 120.) as f32; let top = (0..s.n).filter(|&i| s.pk[i] == WATER).map(|i| s.px[i][2]).fold(0f32, f32::max);
        let ball = 4.188_790_2 * r * r * r; let want = cap_depth(r, rho * (n as f32 / 8.) / ball) - r; let got = (top - 0.25) - z; println!("{name}: {n} parcels for a ball of {:.0}; its middle lies {got:.2} cells under the water's top, Archimedes says {want:.2}", ball * 8.);
        assert!((got - want).abs() < 0.4, "{name} lies {got} deep and {want} is its weight's");
    }
    for name in ["nickel", "gold", "iron", "granite", "glass"] { let mut s = pool([28, 28, 32], 13.); let r = 2.2; let (l, _) = ball(&mut s, name, r, [14., 14., 18.], 293.); run(&mut s, 360); let z = s.mv[l].p[2]; println!("{name}: its middle rests {:.2} cells over the floor", z - 2.); assert!(z - 2. < r + 0.6 && z - 2. > r - 0.7, "{name} did not come to rest on the floor: {z}"); }
    // the planted fault: every stuff with water's weight. Nickel then stays up.
    let mut s = pool([28, 28, 32], 13.); for k in 1..NST { s.st[k][stuff::W] = 1.; } s.line(); let (l, _) = ball(&mut s, "nickel", 2.2, [14., 14., 18.], 293.); run(&mut s, 360); assert!(s.mv[l].p[2] - 2. > 3.5, "a nickel ball as light as water sank");
}

#[test]
fn c_gold_melts_in_the_torch_and_sets_in_the_cold() {
    let mut s = pool([24, 24, 20], 0.); let st = stuff_of("gold"); let (_, n) = ball(&mut s, "gold", 2.2, [12., 12., 4.3], 293.); let n = n as usize; run(&mut s, 30);
    s.tool(0, [12., 12., 4.], 6., 3.0e6, 20., 1700., 0); run(&mut s, 300); let wet = count(&s, st, WATER); println!("gold in the torch: {wet} of {n} parcels are liquid, the hottest at {:.0} K", (0..s.n).map(|i| s.pt[i]).fold(0f32, f32::max));
    assert!(wet * 10 >= n * 9, "{wet} of {n} parcels of gold melted"); assert!(s.pt.iter().all(|&t| t <= 1701.), "the torch heats past its own heat");
    s.tool(0, [12., 12., 4.], 0., 0., 20., 1700., 0); s.tool(1, [12., 12., 3.], 12., -3.0e6, 250., 6000., 0); run(&mut s, 600); let hard = count(&s, st, ICE); println!("gold in the cold: {hard} of {n} parcels are solid again, {} in pieces", (0..s.n).filter(|&i| s.pl[i] != 0).count());
    assert!(hard * 10 >= n * 9, "{hard} of {n} parcels of gold set");
    // the planted fault: gold with water's melting point never melts at 1,700 K worth of water's heat... it melts at once; so the fault is a torch that reads water's heats
    let mut p = pool([24, 24, 20], 0.); ball(&mut p, "gold", 2.2, [12., 12., 4.3], 293.); p.tool(0, [12., 12., 4.], 6., 3.0e6, 20., 1700., 0); for k in 1..NST { p.tl[0][k] = p.tl[0][0]; } run(&mut p, 300); assert!(p.pt.iter().any(|&t| t > 1701.), "a torch that reads water's heats stops gold at its own");
}

#[test]
fn d_oak_burns_in_air_and_not_under_water() {
    let mut s = pool([24, 24, 24], 0.); let (_, n) = block(&mut s, "oak", [2., 2., 1.5], [12., 12., 3.6], 293.); s.tool(0, [12., 12., 3.6], 4., 2.0e6, 20., 700., 0); run(&mut s, 120); s.tool(0, [12., 12., 3.6], 0., 0., 20., 700., 0);
    let lit = s.books.n_burn; run(&mut s, 1500); let hot = (0..s.n).map(|i| s.pt[i]).fold(0f32, f32::max); println!("oak in air: {} of {n} parcels burnt, {lit} of them under the torch; the hottest parcel left is at {hot:.0} K", s.books.n_burn);
    assert!(s.books.n_burn * 10 >= n as i64 * 9, "{} of {n} parcels of oak burnt", s.books.n_burn); assert!(s.books.fire > 0);
    let mut w = pool([24, 24, 24], 12.); let (l, n) = block(&mut w, "oak", [2., 2., 1.5], [12., 12., 3.6], 293.); w.anchor(l, 1); for i in 0..w.n { if w.pl[i] as usize == l { w.books.put -= w.ph[i] as i64; w.ph[i] = w.enth(700., stuff_of("oak")); w.books.put += w.ph[i] as i64; } }
    run(&mut w, 300); println!("oak at 700 K held under water: {} of {n} parcels burnt", w.books.n_burn); assert_eq!(w.books.n_burn, 0, "oak burnt under water");
    // the planted fault: oak that never kindles. The torch then burns none of it.
    let mut p = pool([24, 24, 24], 0.); p.set_stuff(stuff_of("oak"), stuff::KINDLE, 0.); let (_, n) = block(&mut p, "oak", [2., 2., 1.5], [12., 12., 3.6], 293.); p.tool(0, [12., 12., 3.6], 4., 2.0e6, 20., 700., 0); run(&mut p, 600); assert!(p.books.n_burn * 10 < n as i64 * 9, "oak that never kindles burnt");
}

#[test]
fn e_glass_breaks_where_iron_holds() {
    let throw = |name: &str| { let mut s = pool([28, 28, 28], 0.); let (l, n) = ball(&mut s, name, 2.4, [14., 14., 14.], 293.); for i in 0..s.n { if s.pl[i] as usize == l { s.pv[i][2] = -70.; } } run(&mut s, 90); let pieces = (ICE0..NMOV).filter(|&b| s.mv[b].on != 0).count(); println!("{name} thrown at the floor at 70 cells a second: {} cracks, {pieces} pieces of {n} parcels", s.books.n_crack); (s.books.n_crack, pieces) };
    let (c, p) = throw("glass"); assert!(c >= 1 && p >= 3, "glass held: {c} cracks, {p} pieces"); let (c, p) = throw("iron"); assert!(c == 0 && p == 1, "iron broke: {c} cracks, {p} pieces");
    // the planted fault: glass as strong as iron
    let mut s = pool([28, 28, 28], 0.); s.set_stuff(stuff_of("glass"), stuff::STRONG, 6e6); let (l, _) = ball(&mut s, "glass", 2.4, [14., 14., 14.], 293.); for i in 0..s.n { if s.pl[i] as usize == l { s.pv[i][2] = -70.; } } run(&mut s, 90); assert_eq!(s.books.n_crack, 0, "glass as strong as iron broke");
}

#[test]
fn f_a_nickel_ball_at_3000_k_boils_the_pool() {
    let mut s = pool([28, 28, 32], 13.); let st = stuff_of("nickel"); let (_, n) = ball(&mut s, "nickel", 2.2, [14., 14., 19.], 3000.); let h0: i64 = (0..s.n).filter(|&i| s.pk[i] >> 2 == st as u8).map(|i| s.ph[i] as i64).sum(); let mut most = 0; for _ in 0..600 { s.step(DT); books(&s); most = most.max(s.nsteam); }
    let h1: i64 = (0..s.n).filter(|&i| s.pk[i] >> 2 == st as u8).map(|i| s.ph[i] as i64).sum(); let t = (0..s.n).filter(|&i| s.pk[i] >> 2 == st as u8).map(|i| s.pt[i]).fold(0f32, f32::max);
    println!("nickel at 3,000 K in the pool: {n} parcels gave {:.1} MJ each for a kilogram of water's parcel in ten seconds, {most} parcels of steam at once, {} left by the top; its hottest parcel is at {t:.0} K", (h0 - h1) as f64 / 16e6 / n as f64, s.books.n_sky);
    assert!(most > 20 && h1 < h0, "no steam from nickel at 3,000 K");
    // the planted fault: the ball laid at the pool's own heat
    let mut p = pool([28, 28, 32], 13.); ball(&mut p, "nickel", 2.2, [14., 14., 19.], 293.); let mut most = 0; for _ in 0..300 { p.step(DT); most = most.max(p.nsteam); } assert_eq!(most, 0, "a cold ball made steam");
}

#[test]
fn g_the_same_calls_give_the_same_bits() {
    let go = || { let mut s = pool([24, 24, 24], 8.); ball(&mut s, "glass", 2., [9., 12., 16.], 293.); block(&mut s, "oak", [2., 2., 1.], [15., 12., 13.], 650.); ball(&mut s, "gold", 1.6, [12., 8., 15.], 1500.); for _ in 0..240 { s.step(DT); } holon_stuff_ref::sha::sha256(&s.bytes()) };
    assert_eq!(go(), go());
}

/// Rough play with every stuff: balls and blocks by a die, laid at any heat, under a torch and a cold spot, in a pool or on
/// a dry floor. After every step the books close and every number is a number.
#[test]
fn h_rough_play_with_every_stuff() {
    let (worlds, steps, burnt, cracks, gas, bad) = rough(false); assert!(bad.is_none(), "{}", bad.unwrap());
    println!("rough play: {worlds} worlds, {steps} steps, {burnt} parcels burnt, {cracks} cracks, {gas} parcels of a stuff's gas at once; the books closed after every step");
    assert!(burnt > 0 && cracks > 0 && gas > 0, "rough play reached no fire, no crack or no gas of a stuff");
    // the planted fault: no bound on what a parcel holds and no care for a light cell. A parcel's heat then runs past 32 bits.
    assert!(rough(true).5.is_some(), "rough play without the bounds of heat closed its books");
}
fn rough(plant: bool) -> (usize, usize, i64, i64, usize, Option<String>) {
    struct Die(u64); impl Die { fn u(&mut self) -> f32 { self.0 ^= self.0 << 13; self.0 ^= self.0 >> 7; self.0 ^= self.0 << 17; (self.0 >> 40) as f32 / 16_777_216. } fn r(&mut self, a: f32, b: f32) -> f32 { a + (b - a) * self.u() } fn n(&mut self, k: usize) -> usize { ((self.u() * k as f32) as usize).min(k - 1) } }
    let mut d = Die(0x9E37_79B9_7F4A_7C15); let (mut worlds, mut steps, mut burnt, mut cracks, mut gas) = (0, 0, 0i64, 0i64, 0usize);
    for w in 0..36 {
        let mut s = pool([24, 24, 24], if d.n(3) == 0 { 0. } else { d.r(3., 12.) }); s.rng = 1 + w as u32 * 7919; if plant { s.set_law(law::CEIL, 0.); s.set_law(law::FLARE, 0.); }
        for _ in 0..1 + d.n(4) { let name = STUFFS[d.n(STUFFS.len())].0; let x = [d.r(6., 18.), d.r(6., 18.), d.r(5., 19.)]; let t = if d.n(2) == 0 { 293. } else { d.r(30., 5800.) }; let (l, _) = if d.n(2) == 0 { ball(&mut s, name, d.r(1.2, 2.6), x, t) } else { block(&mut s, name, [d.r(0.8, 2.4), d.r(0.8, 2.4), d.r(0.8, 2.), ], x, t) }; let v = [d.r(-40., 40.), d.r(-40., 40.), d.r(-80., 30.)]; if d.n(2) == 0 { for i in 0..s.n { if s.pl[i] as usize == l && l != 0 { s.pv[i] = [v[0], v[1], v[2], s.pv[i][3]]; } } } }
        if d.n(2) == 0 { s.tool(0, [d.r(6., 18.), d.r(6., 18.), d.r(3., 12.)], d.r(2., 6.), d.r(1e5, 4e7), 20., d.r(400., 6000.), 0); } if d.n(3) == 0 { s.tool(1, [d.r(6., 18.), d.r(6., 18.), d.r(3., 12.)], d.r(2., 6.), -d.r(1e5, 4e7), d.r(20., 270.), 6000., 0); }
        for _ in 0..150 { s.step(DT); let b = &s.books; if s.owed() != 0 || s.n as i64 != b.n_put - b.n_lost - b.n_sky - b.n_drain - b.n_burn { return (worlds, steps, burnt, cracks, gas, Some(format!("world {w}, frame {}: {} of heat is owed", s.frame, s.owed()))); } steps += 1; for i in 0..s.n { assert!(s.px[i].iter().chain(s.pv[i].iter()).all(|v| v.is_finite()) && s.pt[i].is_finite(), "world {w}, frame {}: a parcel is no number", s.frame); } for m in &s.mv { assert!(m.p.iter().chain(m.v.iter()).chain(m.w.iter()).all(|v| v.is_finite()), "world {w}, frame {}: a mover is no number", s.frame); } gas = gas.max((0..s.n).filter(|&i| s.pk[i] & 3 == STEAM && s.pk[i] >> 2 != 0).count()); }
        worlds += 1; burnt += s.books.n_burn; cracks += s.books.n_crack;
    }
    (worlds, steps, burnt, cracks, gas, None)
}

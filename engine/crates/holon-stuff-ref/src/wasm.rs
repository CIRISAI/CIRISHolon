//! The referee's own calls as WebAssembly exports, by the kernel's names: the gate compares the two after every call.
use crate::state::*;
static mut W: Option<Splash> = None;
static mut LOOK: Vec<[u16; 4]> = Vec::new();
#[allow(static_mut_refs)] fn w() -> &'static mut Splash { unsafe { W.as_mut().unwrap() } }
fn byte(k: i32) -> u8 { u8::try_from(k).unwrap() }
macro_rules! f { ($($n:ident ($($a:ident : $t:ty),*) $(-> $r:ty)? $b:block)*) => { $(#[no_mangle] pub extern "C" fn $n($($a: $t),*) $(-> $r)? $b)* } }
f! {
    w_begin(nx: i32, ny: i32, nz: i32, closed: i32, ppc: i32) -> i32 { unsafe { let Some(new) = Splash::new(nx as usize, ny as usize, nz as usize, closed, ppc) else { return 0 }; W = Some(new); let s = w(); s.px.reserve_exact(NPMAX); s.pv.reserve_exact(NPMAX); s.ph.reserve_exact(NPMAX); s.pt.reserve_exact(NPMAX); s.pk.reserve_exact(NPMAX); s.pl.reserve_exact(NPMAX); s.rows.reserve_exact(NCMAX / 8); s.blocks.reserve_exact(NCMAX / 4); s.jv.reserve_exact(JMAX); s.ji.reserve_exact(JMAX); s.hits.reserve_exact(HMAX); s.pairs.reserve_exact(QMAX); s.blows.reserve_exact(BMAX); s.world.reserve_exact(WMAX); (*std::ptr::addr_of_mut!(LOOK)).reserve_exact(NPMAX); 1 } }
    w_law(k: i32, v: f32) { w().set_law(k as usize, v); }
    w_stuff(s: i32, k: i32, v: f32) { w().set_stuff(s as usize, k as usize, v); }
    w_pull(x: f32, y: f32, z: f32, r: f32, gs: f32) { w().set_pull([x, y, z, r], gs); }
    w_world(kind: i32, ax: f32, ay: f32, az: f32, bx: f32, by: f32, bz: f32, r: f32) -> i32 { if w().world.len() >= WMAX { return -1; } w().world.push(Part { kind, a: [ax, ay, az], b: [bx, by, bz], r }); w().world.len() as i32 }
    w_lay() { w().lay(); }
    w_part(s: i32, k: i32, kind: i32, ax: f32, ay: f32, az: f32, bx: f32, by: f32, bz: f32, r: f32) { w().set_part(s as usize, k as usize, Part { kind, a: [ax, ay, az], b: [bx, by, bz], r }); }
    w_fill(kind: i32, label: i32, t: f32, jit: f32) -> i32 { w().fill(byte(kind), byte(label), t, jit) }
    w_put(kind: i32, label: i32, x: f32, y: f32, z: f32, u: f32, v: f32, ww: f32, t: f32) -> i32 { w().put(byte(kind), byte(label), [x, y, z], [u, v, ww], t) }
    w_anchor(b: i32, on: i32) { w().anchor(b as usize, on); }
    w_thing(shape: i32, scale: f32, hold: f32, mass: f32, i1: f32, i2: f32, i3: f32, skin: f32, e: f32, mu: f32, x: f32, y: f32, z: f32, u: f32, v: f32, ww: f32) -> i32 { w().thing(shape, scale, hold, mass, [i1, i2, i3], skin, e, mu, [x, y, z], [u, v, ww]) }
    w_heat(b: i32, cap: f32, t: f32, air: f32) { w().warm_thing(b as usize, cap, t, air); }
    w_turn(b: i32, q0: f32, q1: f32, q2: f32, q3: f32) { w().turn_thing(b as usize, [q0, q1, q2, q3]); }
    w_drive(b: i32, held: i32, u: f32, v: f32, ww: f32, x: f32, y: f32, z: f32) { w().drive(b as usize, held, [u, v, ww], [x, y, z]); }
    w_lose(b: i32) { w().drop_thing(b as usize); }
    w_shove(b: i32, x: f32, y: f32, z: f32, jx: f32, jy: f32, jz: f32) { w().shove(b as usize, [x, y, z], [jx, jy, jz]); }
    w_tool(k: i32, x: f32, y: f32, z: f32, r: f32, q: f32, tlo: f32, thi: f32, label: i32) { w().tool(k as usize, [x, y, z], r, q, tlo, thi, label); }
    w_pour(n: i32, x: f32, y: f32, z: f32, r: f32, u: f32, v: f32, ww: f32, t: f32) -> i32 { w().pour(n, [x, y, z], r, [u, v, ww], t) }
    w_drain(n: i32, x: f32, y: f32, z: f32, r: f32) -> i32 { w().drain(n, [x, y, z], r) }
    w_free() -> i32 { w().free_label() as i32 }
    w_step(dt: f32) { w().step(dt); }
    w_call(k: i32, dt: f32) { w().call(k as usize, dt); }
    w_owed() -> i64 { w().owed() }
}
#[no_mangle] #[allow(static_mut_refs)] pub extern "C" fn w_look() -> i32 { unsafe { w().look(&mut LOOK); } w().n as i32 }
/// Where an array lies.
#[no_mangle] #[allow(static_mut_refs)]
pub extern "C" fn w_at(k: i32) -> i32 { let s = w(); macro_rules! p { ($v:expr) => { $v.as_ptr() as usize as i32 } }
    match k { 0 => p!(s.px), 1 => p!(s.pv), 2 => p!(s.ph), 3 => p!(s.pt), 4 => p!(s.pk), 5 => p!(s.pl), 6 => p!(s.fu), 7 => p!(s.fv), 8 => p!(s.fw), 9 => p!(s.cc), 10 => p!(s.wu), 11 => p!(s.wv), 12 => p!(s.ww), 13 => p!(s.wc), 14 => p!(s.gu), 15 => p!(s.gv), 16 => p!(s.gw), 17 => p!(s.wn), 18 => p!(s.su), 19 => p!(s.sv), 20 => p!(s.sw), 21 => p!(s.iu), 22 => p!(s.iv), 23 => p!(s.iw), 24 => p!(s.ty), 25 => p!(s.lc), 26 => p!(s.ln), 27 => p!(s.nm), 28 => p!(s.kx), 29 => p!(s.ky), 30 => p!(s.kz), 31 => p!(s.ax), 32 => p!(s.ay), 33 => p!(s.az), 34 => p!(s.dg), 35 => p!(s.di), 36 => p!(s.p), 37 => p!(s.e), 38 => p!(s.ma[0]), 39 => p!(s.ma[1]), 40 => p!(s.ma[2]), 41 => p!(s.mb[0]), 42 => p!(s.mb[1]), 43 => p!(s.mb[2]), 44 => p!(s.mc[0]), 45 => p!(s.mc[1]), 46 => p!(s.mc[2]), 47 => p!(s.du[0]), 48 => p!(s.du[1]), 49 => p!(s.du[2]), 50 => p!(s.vu[0]), 51 => p!(s.vu[1]), 52 => p!(s.vu[2]), 53 => p!(s.hq), 54 => p!(s.hs), 55 => p!(s.cn), 56 => p!(s.ts), 57 => p!(s.ex), 58 => p!(s.up), 59 => p!(s.un), 60 => p!(s.rl), 61 => p!(s.rr), 62 => p!(s.al), 63 => p!(s.ar), 64 => p!(s.rows), 65 => p!(s.blocks), 66 => p!(s.jv), 67 => p!(s.ji), 68 => p!(s.hits), 69 => p!(s.pairs), 70 => p!(s.blows), 71 => p!(s.mv), 72 => p!(s.world), 73 => p!(s.tools), 74 => p!(s.law), 75 => &s.books as *const Books as usize as i32, 76 => unsafe { p!(LOOK) }, 77 => p!(s.shapes), 78 => p!(s.r), 79 => p!(s.z), 80 => p!(s.s), 81 => p!(s.q), 82 => p!(s.ul), 83 => p!(s.ur), 84 => p!(s.hl), 85 => p!(s.hr), _ => 0 } }
/// A number of the world: how many parcels, rows, blocks, covered faces, meetings, pairs, blows, still solids; and the rest.
#[no_mangle]
pub extern "C" fn w_num(k: i32) -> f64 { let s = w(); match k { 0 => s.n as f64, 1 => s.rows.len() as f64, 2 => s.blocks.len() as f64, 3 => s.jv.len() as f64, 4 => s.hits.len() as f64, 5 => s.pairs.len() as f64, 6 => s.blows.len() as f64, 7 => s.world.len() as f64, 8 => s.nice as f64, 9 => s.nsteam as f64, 10 => s.hot as f64, 11 => s.cells as f64, 12 => s.it as f64, 13 => s.itv as f64, 14 => s.res as f64, 15 => s.vmax as f64, 16 => s.t, 17 => s.frame as f64, 18 => s.rng as f64, 19 => s.nx as f64, 20 => s.ny as f64, 21 => s.nz as f64, 22 => s.v0 as f64, 23 => s.sz as f64, 24 => s.nc as f64, 25 => s.closed as f64, 26 => s.ppc as f64, 27 => s.rp as f64, 28 => s.ici as f64, 29 => s.icw as f64, 30 => s.ics as f64, 31 => s.lm as f64, 32 => s.lv as f64, 33 => s.hb as f64, 34 => s.gs as f64, 35 => s.pull[0] as f64, 36 => s.pull[1] as f64, 37 => s.pull[2] as f64, 38 => s.pull[3] as f64, _ => 0. } }

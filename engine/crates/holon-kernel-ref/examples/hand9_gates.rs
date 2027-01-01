//! HAND-9's referee gates (`conformance/unify/HAND9_STAKE.md`, frozen at a8826ed8, section 3) on the bit referee
//! `holon_kernel_ref::kept9` (SPEC_HAND9_MASS). Each subcommand prints its gate's numbers and its verdict; a plant flag
//! runs the gate with the stake's planted fault, which must turn it red.
//!   gk2 [--plant-pk2]   the 36 nodes at three starts against KEPT_NODES.txt; 1,000 LCG modes against kept_nodes.mjs
//!   gk3 [--plant-pk3]   the axes turned: m(T k) at start 0 = m(k) at start 1 (1,000 modes); the light point at 100 of
//!                       HAND-6's fixed modes, all fields and photon axes; the electron's point at 100 of HAND-5's loop
//!                       points (`--form w --lam x` set the electron's clause alone; the stake's are 9 and 1)
//!   gk4 [--plant-pk4]   the seven corners' masses above 1e-6
//!   gk5 [--plant-pk5]   the six (pi/3) e_a masses below 0.5
//! The paths are relative to the worktree's root (run from `engine/`: `..`).
use holon_kernel_ref::beat2::Trig;
use holon_kernel_ref::h5e::H5e;
use holon_kernel_ref::kept9::{Kept9, KeptPlants, FORM_K10, FORM_K9};
use holon_kernel_ref::loop1;
use std::f64::consts::PI;

const ROOT: &str = "..";

fn list_frames(frames: [usize; 3]) -> Vec<(usize, f64)> {
    holon_kernel_ref::hand5::lists_frames(frames).0 .0.iter().map(|s| (s.axis, s.alpha)).collect()
}
/// The beat started `r` frames later, with the base frames permuted by `sigma` in time (P-K3: `[0, 2, 1]`).
fn frames_from(r: usize, sigma: [usize; 3]) -> [usize; 3] {
    [sigma[r % 3], sigma[(r + 1) % 3], sigma[(r + 2) % 3]]
}
fn kept<'a>(form: i32, list: &'a [(usize, f64)], plants: KeptPlants) -> Kept9<'a> {
    Kept9 { form, lam: 1.0, plant_pk0: false, plants, list, sincos: loop1::sincos }
}
fn hexf(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).unwrap())
}

/// ECMAScript's `Number.prototype.toExponential(12)` (HAND9_AMEND1 section 2): 13 significant digits rounded to
/// nearest from the value's exact decimal expansion, an exact decimal tie to the larger magnitude, minus zero written
/// `0.000000000000e+0`, the exponent written `e+N` or `e-N`. Rust's `{:.12e}` rounds a tie to even, so the expansion
/// is taken exact (`{:.800e}` holds every digit of any f64) and rounded here.
fn es_exp12(x: f64) -> String {
    assert!(x.is_finite());
    if x == 0.0 {
        return "0.000000000000e+0".into();
    }
    let s = format!("{:.800e}", x.abs());
    let (mant, ex) = s.split_once('e').unwrap();
    let mut e: i32 = ex.parse().unwrap();
    let digits: Vec<u8> = mant.bytes().filter(|b| b.is_ascii_digit()).map(|b| b - b'0').collect();
    let mut d: Vec<u8> = digits[..13].to_vec();
    if digits[13] >= 5 {
        let mut i = 12;
        loop {
            if d[i] == 9 {
                d[i] = 0;
                if i == 0 {
                    d.insert(0, 1);
                    d.truncate(13);
                    e += 1;
                    break;
                }
                i -= 1;
            } else {
                d[i] += 1;
                break;
            }
        }
    }
    let body: String = d[1..].iter().map(|v| char::from(b'0' + v)).collect();
    format!("{}{}.{}e{}{}", if x < 0.0 { "-" } else { "" }, d[0], body, if e < 0 { "-" } else { "+" }, e.abs())
}

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

/// kept_nodes.mjs's 36 nodes in its own order.
fn nodes() -> Vec<(String, [f64; 3])> {
    let th0 = ((5f64.sqrt() - 1.0) / 2.0).asin();
    let mut v = vec![("origin".to_string(), [0.0; 3])];
    for a in 0..3 {
        for sg in [1.0, -1.0] {
            let mut k1 = [0.0; 3];
            k1[a] = sg * PI / 3.0;
            v.push(("(pi/3) e_a".into(), k1));
            let mut k2 = [0.0; 3];
            k2[a] = sg * 2.0 * PI / 3.0;
            v.push(("(2pi/3) e_a".into(), k2));
        }
    }
    for m in 0..8 {
        let e = [if m & 1 != 0 { 1.0 } else { -1.0 }, if m & 2 != 0 { 1.0 } else { -1.0 }, if m & 4 != 0 { 1.0 } else { -1.0 }];
        let pr = e[0] * e[1] * e[2];
        v.push((if pr > 0.0 { "(pi/2)^3 +" } else { "(pi/2)^3 -" }.into(), [e[0] * PI / 2.0, e[1] * PI / 2.0, e[2] * PI / 2.0]));
        if pr < 0.0 {
            v.push(("theta eps".into(), [e[0] * th0, e[1] * th0, e[2] * th0]));
            v.push(("(pi-theta) eps".into(), [e[0] * (PI - th0), e[1] * (PI - th0), e[2] * (PI - th0)]));
        }
    }
    for k in [[PI, 0.0, 0.0], [0.0, PI, 0.0], [0.0, 0.0, PI]] {
        v.push(("pi e_a".into(), k));
    }
    for k in [[PI, PI, 0.0], [0.0, PI, PI], [PI, 0.0, PI]] {
        v.push(("(pi,pi,0)".into(), k));
    }
    v.push(("(pi,pi,pi)".into(), [PI, PI, PI]));
    v
}

fn gk2(pk2: bool) -> bool {
    let pl = KeptPlants { k2: pk2, ..Default::default() };
    let lists: Vec<Vec<(usize, f64)>> = (0..3).map(|r| list_frames(frames_from(r, [0, 1, 2]))).collect();
    let text = std::fs::read_to_string(format!("{ROOT}/conformance/unify/kept_hand/KEPT_NODES.txt")).unwrap();
    let rows: Vec<Vec<&str>> = text.lines().filter(|l| !l.starts_with('#') && !l.starts_with("grace-sched")).map(|l| l.split_whitespace().collect()).filter(|t: &Vec<&str>| t.len() >= 9).collect();
    let nd = nodes();
    assert_eq!(rows.len(), 36, "KEPT_NODES rows");
    let (mut e_hex, mut e_dig, mut e_size) = (0.0f64, 0.0f64, 0.0f64);
    let mut worst = String::new();
    let (mut agree, mut cmp) = (0, 0);
    let (mut size_agree, mut size_cmp) = (0, 0);
    let mut ratio = 0.0f64;
    let mut first_miss = String::new();
    let mut size_miss: Vec<String> = Vec::new();
    for (i, t) in rows.iter().enumerate() {
        let n = t.len();
        let (name, k) = &nd[i];
        // the k/pi column, to its six decimals
        let kp: Vec<f64> = t[n - 8].split(',').map(|x| x.parse().unwrap()).collect();
        for a in 0..3 {
            assert!((kp[a] - k[a] / PI).abs() < 1e-6, "node {i} {name} k/pi");
        }
        let hx = hexf(t[n - 1]);
        let step: Vec<f64> = (0..3).map(|j| t[n - 7 + j].parse().unwrap()).collect();
        let size: Vec<f64> = (0..3).map(|j| t[n - 4 + j].parse().unwrap()).collect();
        for r in 0..3 {
            let m = kept(FORM_K9, &lists[r], pl).m(*k);
            let d = if r == 0 { (m - hx).abs() } else { (m - step[r]).abs() };
            if r > 0 {
                // HAND9_AMEND1: the referee printed by ECMAScript's toExponential(12), character for character
                cmp += 1;
                if es_exp12(m) == t[n - 7 + r] {
                    agree += 1;
                } else if first_miss.is_empty() {
                    first_miss = format!("node {i} {name} start {r}: referee prints {} record {}", es_exp12(m), t[n - 7 + r]);
                }
                if step[r] != 0.0 {
                    let e = step[r].abs().log10().floor() as i32;
                    let h = 0.5 * 10f64.powi(e - 12);
                    ratio = ratio.max(d / h);
                }
            }
            if r == 0 {
                e_hex = e_hex.max(d);
            } else if d > e_dig {
                e_dig = d;
                worst = format!("node {i} {name} start {r}: referee {m:.15e} record {:.12e}", step[r]);
            }
            let ms = kept(FORM_K10, &lists[r], pl).m(*k);
            e_size = e_size.max((ms - size[r]).abs());
            size_cmp += 1;
            if es_exp12(ms) == t[n - 4 + r] {
                size_agree += 1;
            } else {
                size_miss.push(format!("node {i} {name} start {r}: {} against {}", es_exp12(ms), t[n - 4 + r]));
            }
        }
    }
    // 1,000 modes against kept_nodes.mjs
    let mt = std::fs::read_to_string(format!("{ROOT}/conformance/unify/hand9_runs/GK2_MODES.txt")).unwrap();
    let (mut e_modes, mut e_modes_size) = (0.0f64, 0.0f64);
    let mut nmodes = 0;
    for l in mt.lines().filter(|l| !l.starts_with('#')) {
        let t: Vec<f64> = l.split_whitespace().map(hexf).collect();
        let k = [t[0], t[1], t[2]];
        for r in 0..3 {
            e_modes = e_modes.max((kept(FORM_K9, &lists[r], pl).m(k) - t[3 + r]).abs());
            e_modes_size = e_modes_size.max((kept(FORM_K10, &lists[r], pl).m(k) - t[6 + r]).abs());
        }
        nmodes += 1;
    }
    // HAND9_AMEND1: start 0 and the modes within 1e-14; starts 1, 2 EXACT in the record's printed form
    let ok = e_hex <= 1e-14 && agree == cmp && cmp == 72 && e_modes <= 1e-14;
    println!("G-K2{}: 36 nodes, start 0 against the 64-bit record: largest |diff| {e_hex:.3e}; starts 1, 2 printed by toExponential(12) equal to the record's text at {agree} of {cmp}{}",
        if pk2 { " with P-K2 (the read's axis (1,1,0)/sqrt 2)" } else { "" }, if first_miss.is_empty() { String::new() } else { format!(" (first differing: {first_miss})") });
    println!("  beside: starts 1, 2, the staked number, largest |m - r| {e_dig:.3e} ({worst}); largest |m - r| / half unit {ratio:.4}");
    println!("  {nmodes} LCG modes, three starts, against kept_nodes.mjs's leak: {e_modes:.3e} (bar 1e-14); G-K2 {}", if ok { "green" } else { "RED" });
    println!("  beside (f = 10, by size): nodes printed equal at {size_agree} of {size_cmp}, largest |diff| {e_size:.3e}; modes {e_modes_size:.3e}");
    for m in size_miss.iter().take(6) {
        println!("    f = 10 differing: {m}");
    }
    ok
}

fn gk3(pk3: bool, form_e: i32, lam_e: f64) -> bool {
    let sigma = if pk3 { [0, 2, 1] } else { [0, 1, 2] };
    let f0 = frames_from(0, sigma);
    let f1 = frames_from(1, sigma);
    let l0 = list_frames(f0);
    let l1 = list_frames(f1);
    let k0 = kept(FORM_K9, &l0, KeptPlants::default());
    let k1 = kept(FORM_K9, &l1, KeptPlants::default());
    let mut rng = Lcg(0x4839_2026);
    let mut e_m = 0.0f64;
    for _ in 0..1000 {
        let k = [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)];
        let tk = [k[1], k[2], k[0]];
        e_m = e_m.max((k0.m(tk) - k1.m(k)).abs());
    }
    // the light point at the first 100 of HAND-6's G-Z1 modes (its LCG, the uniform ones), q = 1e-3 along each axis
    let mut rng = Lcg(0x4836_2026);
    let modes: Vec<[f64; 3]> = (0..100).map(|_| [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)]).collect();
    let (mut e_i, mut big) = (0.0f64, 0.0f64);
    let pl = KeptPlants::default();
    for k in &modes {
        let tk = [k[1], k[2], k[0]];
        for a in 0..3 {
            let mut q0 = [0.0; 3];
            q0[a] = 1e-3;
            let mut q1 = [0.0; 3];
            q1[(a + 1) % 3] = 1e-3;
            // scalar: X' = X; vector: X = A_{b+1} at start 1, X' = A_b at start 0
            for (fs0, fs1) in [(0usize, 0usize), (1, 2), (2, 3), (3, 1)] {
                let i0 = holon_kernel_ref::hand5::pol_integrand5f_g(FORM_K9, fs0, 0, 1.0, q0, tk, f0, pl);
                let i1 = holon_kernel_ref::hand5::pol_integrand5f_g(FORM_K9, fs1, 0, 1.0, q1, *k, f1, pl);
                e_i = e_i.max((i0[0] - i1[0]).abs()).max((i0[1] - i1[1]).abs());
                big = big.max(i1[0].abs());
            }
        }
    }
    // the electron's point at the first 100 of HAND-5's loop points (`hand9_pins.rs`'s draws): at T l on start 0, axis a, against
    // l on start 1, axis a + 1; a difference alone is printed
    let mut rng = Lcg(0x4838_2030);
    let loops: Vec<[f64; 3]> = (0..1000).map(|_| {
        let l = [(2.0 * rng.u() - 1.0) * 1.3, (2.0 * rng.u() - 1.0) * 1.3, (2.0 * rng.u() - 1.0) * 1.3];
        rng.u();
        if rng.u() >= 0.5 { rng.u(); rng.u(); }
        l
    }).take(100).collect();
    let point = |list: &Vec<(usize, f64)>| {
        let mut h = H5e::with_list(Trig::Kernel, list.clone());
        assert!(h.set(lam_e, 0) == 1 && h.set_form(form_e) == 1);
        h
    };
    let (mut p0, mut p1) = (point(&l0), point(&l1));
    let (mut e_e, mut e_rel, mut at) = (0.0f64, 0.0f64, 0usize);
    for (n, l) in loops.iter().enumerate() {
        let (a0, a1) = (p0.point([l[1], l[2], l[0]]).expect("in bounds"), p1.point(*l).expect("in bounds"));
        for a in 0..3 {
            let (x, y) = (a0.v[a], a1.v[(a + 1) % 3]);
            let d = (x - y).abs();
            if d > e_e { e_e = d; at = n; }
            let b = (a + 1) % 3;
            e_rel = e_rel.max(d / (a1.sa / a1.hz + a1.sb[b] / (3.0 * a1.hp)));
        }
    }
    // HAND9_AMEND3 section 4 item 8: the stake's 1e-13 on the values the stencils take, through the five-point rule's weights
    // (their sizes sum to 3/2), on the scale of H5E-G1 (d)
    let bars = [e_m <= 1e-14, e_i <= 1e-13, e_rel <= 1.5e-13];
    // green when every bar is met; the plant is convicted when it breaks every bar, the electron's in its own number
    let ok = if pk3 { bars.iter().any(|&x| x) } else { bars.iter().all(|&x| x) };
    println!("G-K3{}: 1,000 modes, m(T k) at start 0 against m(k) at start 1: {e_m:.3e} (bar 1e-14); the light point at 100 modes x 3 axes x 4 fields: {e_i:.3e} (bar 1e-13; largest |I| {big:.3e}); the electron's point, form {form_e} at lam {lam_e}, at 100 loop points x 3 axes: {e_rel:.3e} of SA / hz + SB_j / (3 hp) (bar 1.5e-13; the largest |diff| {e_e:.3e}, at point {at}): {}",
        if pk3 { " with P-K3 (frames 1 and 2 swapped)" } else { "" }, if ok { "green" } else { "RED" });
    ok
}

fn gk4(pk4: bool) -> bool {
    let l0 = list_frames([0, 1, 2]);
    let k = kept(FORM_K9, &l0, KeptPlants { k4: pk4, ..Default::default() });
    let mut lo = f64::INFINITY;
    for c in 1..8 {
        let p = [if c & 1 != 0 { PI } else { 0.0 }, if c & 2 != 0 { PI } else { 0.0 }, if c & 4 != 0 { PI } else { 0.0 }];
        let m = k.m(p);
        println!("  corner {p:?}: {m:.6e}");
        lo = lo.min(m);
    }
    let ok = lo > 1e-6;
    println!("G-K4{}: the seven corners' smallest mass {lo:.4e} (bar above 1e-6): {}", if pk4 { " with P-K4 (the read once a frame)" } else { "" }, if ok { "green" } else { "RED" });
    ok
}

fn gk5(pk5: bool) -> bool {
    let l0 = list_frames([0, 1, 2]);
    let k = kept(FORM_K9, &l0, KeptPlants::default());
    let m8 = holon_kernel_ref::mass8::Mass8 { form: holon_kernel_ref::mass8::FORM_F3, lam: 1.0, plant_pm0: false, list: &l0, sincos: loop1::sincos };
    let mut hi = 0.0f64;
    for a in 0..3 {
        for sg in [1.0, -1.0] {
            let mut p = [0.0; 3];
            p[a] = sg * PI / 3.0;
            let m = if pk5 { m8.m(p) } else { k.m(p) };
            hi = hi.max(m);
        }
    }
    let ok = hi < 0.5;
    println!("G-K5{}: the six (pi/3) e_a points' largest mass {hi:.6} (bar below 0.5): {}", if pk5 { " with P-K5 (F3, the fresh reader)" } else { "" }, if ok { "green" } else { "RED" });
    ok
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let has = |f: &str| a.iter().any(|x| x == f);
    let ok = match a.first().map(|s| s.as_str()) {
        Some("gk2") => gk2(has("--plant-pk2")),
        Some("gk3") => {
            let val = |f: &str| a.iter().position(|x| x == f).map(|i| a[i + 1].clone());
            gk3(has("--plant-pk3"), val("--form").map(|x| x.parse().unwrap()).unwrap_or(FORM_K9), val("--lam").map(|x| x.parse().unwrap()).unwrap_or(1.0))
        }
        Some("gk4") => gk4(has("--plant-pk4")),
        Some("gk5") => gk5(has("--plant-pk5")),
        _ => panic!("usage: hand9_gates gk2|gk3|gk4|gk5 [--plant-...]"),
    };
    println!("{}", if ok { "GATE GREEN" } else { "GATE RED" });
}

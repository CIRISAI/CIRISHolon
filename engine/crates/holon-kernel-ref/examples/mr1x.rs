//! SPEC_S1X amendment 4 (XR3 (1)), the moved host: MOVING-READ-1's frozen driver stages `read-a` and `read-b`
//! (`kernel/frozen/moving_read1/examples/moving_read1.rs`), copied line for line except where they call `Block::new`, `blk.read`,
//! `blk.phi` and `rates` (through `fidelity_series`): those are requests to lane R, answered from a table written by the kernel's
//! runner (`kernel/gate_s1x/mr1_run.mjs`) or the device's. Everything else is the frozen crate's own arithmetic.
//!
//! usage: mr1x <read-a|read-b> <threads> [L] --table <T> --missing <M> [--plant XR-P23]
//!   exit 0: every request answered, the stage's lines printed (plus `XR3BAR` lines: each row's bar from the lane's own series);
//!   exit 3: requests missing, written to <M> (one per line), run the runner and run again.
use mr1_frozen::held_reads::{self, beat_from_n, dot3, par_map};
use mr1_frozen::moving_read::*;
use std::collections::HashMap;
use std::f64::consts::PI;
use std::io::Write;
use std::sync::Mutex;

const H: f64 = 2.0 / 512.0;

// ---- the lane: a table of requests and their answers
struct Lane {
    table: HashMap<u128, Vec<u64>>,
    missing: Mutex<Vec<String>>,
}
fn key(s: &str) -> u128 {
    let (mut a, mut b) = (0xcbf29ce484222325u64, 0x84222325cbf29ce4u64);
    for &c in s.as_bytes() {
        a = (a ^ c as u64).wrapping_mul(0x100000001b3);
        b = (b ^ c as u64).wrapping_mul(0x100000001b3).rotate_left(5);
    }
    ((a as u128) << 64) | b as u128
}
fn hx(x: f64) -> String {
    format!("{:x}", x.to_bits())
}
fn cvec(v: &[C]) -> String {
    v.iter().map(|c| format!("{} {}", hx(c.re), hx(c.im))).collect::<Vec<_>>().join(" ")
}
impl Lane {
    fn load(path: &str) -> Lane {
        let mut table = HashMap::new();
        if let Ok(t) = std::fs::read_to_string(path) {
            for line in t.lines() {
                let mut it = line.split(' ');
                let k = u128::from_str_radix(it.next().unwrap(), 16).unwrap();
                let v: Vec<u64> = it.map(|w| u64::from_str_radix(w, 16).unwrap()).collect();
                table.insert(k, v);
            }
        }
        Lane { table, missing: Mutex::new(Vec::new()) }
    }
    fn get(&self, req: String) -> Option<&Vec<u64>> {
        let r = self.table.get(&key(&req));
        if r.is_none() {
            self.missing.lock().unwrap().push(req);
        }
        r
    }
}
/// a block as lane R builds it: `L`, `k`, the place, the axis, the sub-step list
fn spec(blk: &Block) -> String {
    let subs: Vec<String> = blk.subs.iter().map(|t| format!("{} {}", hx(t.0 as f64), hx(t.1))).collect();
    format!("{} {} {} {} {} {} {} {} {} {}", blk.l, hx(blk.k[0]), hx(blk.k[1]), hx(blk.k[2]), blk.place, hx(blk.n_axis[0]), hx(blk.n_axis[1]), hx(blk.n_axis[2]), blk.subs.len(), subs.join(" "))
}
fn chn(ch: Channel) -> i32 {
    match ch {
        Channel::A => 0,
        Channel::Global => 1,
        Channel::Diluted => 2,
    }
}
fn sigma2_of(sigma: f64) -> i32 {
    let s2 = 2.0 * sigma;
    assert!(s2 == s2.round() && s2.abs() <= (1 << 24) as f64, "2 sigma = {} is not an integer the lane takes; the row stays on the referee", s2);
    s2 as i32
}
/// `fidelity_series` through lane R: `VEC <- psi`, `sxr_pure`; per period `sxr_read`, `sxr_walk`, `sxr_fid`
fn series_lane(lane: &Lane, blk: &Block, psi: &[C], ch: Channel, plane: Plane, h: f64, beats: usize) -> Vec<f64> {
    let s2: Vec<String> = (0..beats).map(|b| sigma2_of(plane.sigma(&blk.subs, blk.place, b, blk.l)).to_string()).collect();
    let req = format!("S {} {} {} {} {} {}", spec(blk), chn(ch), hx(h), beats, cvec(psi), s2.join(" "));
    match lane.get(req) {
        Some(v) => v.iter().map(|&b| f64::from_bits(b)).collect(),
        None => vec![1.0; beats],
    }
}
fn read_lane(lane: &Lane, blk: &Block, rho: &mut [C], ch: Channel, sigma: f64, h: f64) {
    let req = format!("R {} {} {} {} {}", spec(blk), chn(ch), sigma2_of(sigma), hx(h), cvec(rho));
    if let Some(v) = lane.get(req) {
        for (i, c) in rho.iter_mut().enumerate() {
            *c = C::new(f64::from_bits(v[2 * i]), f64::from_bits(v[2 * i + 1]));
        }
    }
}
fn phi_lane(lane: &Lane, blk: &Block, sigma: f64) -> Vec<C> {
    let req = format!("P {} {} {}", spec(blk), sigma2_of(sigma), hx(H));
    match lane.get(req) {
        Some(v) => (0..v.len() / 2).map(|i| C::new(f64::from_bits(v[2 * i]), f64::from_bits(v[2 * i + 1]))).collect(),
        None => vec![C::new(1.0, 0.0); 2 * blk.l],
    }
}

/// amendment 4 section 3: a fit's bar from the lane's own series, `e_G = sum_t |w_t| D_F(t) / (F_t - D_F(t))`, `D_F(t) = 1.4e-14 t`
fn e_fit(f: &[f64], t0: usize, t1: usize) -> f64 {
    let n = (t1 - t0 + 1) as f64;
    let (mut sx, mut sxx) = (0.0, 0.0);
    for t in t0..=t1 {
        sx += t as f64;
        sxx += (t * t) as f64;
    }
    let den = n * sxx - sx * sx;
    let mut e = 0.0;
    for t in t0..=t1 {
        let w = (n * t as f64 - sx) / den;
        let d = 1.4e-14 * t as f64;
        let ft = f[t - 1];
        assert!(ft > d, "a series with F_t <= D_F(t) at t = {}: refused (amendment 4 section 3)", t);
        e += w.abs() * d / (ft - d);
    }
    e
}
/// `rates` through lane R, with the bars of amendment 4 section 3 (`e_first`, `e_second`)
struct RatesX {
    r: Rates,
    e1: f64,
    e2: f64,
}
fn rates_lane(lane: &Lane, blk: &Block, psi: &[C], ch: Channel, plane: Plane, h: f64) -> RatesX {
    let f1 = series_lane(lane, blk, psi, ch, plane, h, 512);
    let f2 = series_lane(lane, blk, psi, ch, plane, h / 2.0, 512);
    let g_h = rate_fit(&f1, 64, 512);
    let g_h2 = rate_fit(&f2, 64, 512);
    let first = if plant("XR-P23") { (2.0 * g_h2 - g_h) / h } else { (4.0 * g_h2 - g_h) / h };
    let r = Rates { g_h, g_h2, first, second: (2.0 * g_h - 4.0 * g_h2) / (h * h) };
    let (e_h, e_h2) = if lane.missing.lock().unwrap().is_empty() { (e_fit(&f1, 64, 512), e_fit(&f2, 64, 512)) } else { (0.0, 0.0) };
    RatesX { r, e1: (4.0 * e_h2 + e_h) / h, e2: (2.0 * e_h + 4.0 * e_h2) / (h * h) }
}
fn plant(p: &str) -> bool {
    let a: Vec<String> = std::env::args().collect();
    a.iter().position(|x| x == "--plant").map(|i| a[i + 1] == p).unwrap_or(false)
}
/// the ratio rule: `p / q` carries `(e_p + |p / q| e_q) / |q|`
fn e_ratio(p: f64, ep: f64, q: f64, eq: f64) -> f64 {
    (ep + (p / q).abs() * eq) / q.abs()
}

// ---- the frozen driver's helpers, verbatim
fn phi_floor() -> f64 {
    std::env::var("MR1_PHI").ok().and_then(|s| s.parse().ok()).expect("set MR1_PHI to the floor printed by stage g0")
}
fn beat_period_k(k: [f64; 3]) -> usize {
    held_reads::period(held_reads::phase(true, k).1, held_reads::PERIOD_TOL)
}
fn frame_period_k(k: [f64; 3]) -> usize {
    held_reads::period(held_reads::phase(false, k).1, held_reads::PERIOD_TOL)
}
fn returning(l: usize, beat: bool) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for idx in 0..l * l * l {
        let k = held_reads::mode_k(idx, l);
        let p = if beat { beat_period_k(k) } else { frame_period_k(k) };
        if p == 0 {
            continue;
        }
        let (vn, _) = held_reads::phase(beat, k);
        if vn < held_reads::CONE_BAR {
            continue;
        }
        v.push(k);
    }
    v
}
fn class_name(per: usize, v: [f64; 3]) -> &'static str {
    let sp = dot3(v, v).sqrt();
    match per {
        3 | 6 => "3/6",
        4 if sp < 1e-9 => "rest",
        4 => "4-moving",
        8 | 16 | 32 => "8/16/32",
        1 | 2 => "1/2",
        _ => "other",
    }
}

fn stage_read_b(lane: &Lane, threads: usize) {
    let phi = phi_floor();
    let (zero, distinct) = (100.0 * phi, 100.0 * phi);
    println!("== TEST (b), V-beat L = 16, places 0 and 2, d = +3, h = 2/512 and h/2, 512 beats, fit 64..512");
    let l = 16;
    let modes = returning(l, true);
    println!("returning modes off the cone: {}", modes.len());
    println!("# table: place m0 m1 m2 period g cos2 first/f pred(1-f cos2) second gamma(h) gamma(h/2)");
    for place in [0usize, 2] {
        let subs = Carrier::Beat { start: 0 }.subs();
        let plane = Plane { c: 0.0, d: 3.0 };
        let res = par_map(&modes, threads, |k| {
            let blk = Block::new(l, *k, subs.clone(), place, diag());
            let u = blk.band_plus().unwrap();
            let psi = block_vec(&blk, u, 0);
            let rx = rates_lane(lane, &blk, &psi, Channel::A, plane, H);
            let v = held_reads::group_velocity_beat(*k);
            let g = 1.0 - (v[0] + v[1] + v[2]) / 3.0;
            ((rx.r, rx.e1, rx.e2), blk.cos_theta().powi(2), g, beat_period_k(*k))
        });
        let f = 1.0 / (2.0 * l as f64);
        let mut r1: Vec<f64> = Vec::new();
        let mut dev: f64 = 0.0;
        let mut spared = 0;
        let mut spared_r = 0;
        let (mut e1max, mut e2max) = (0.0f64, 0.0f64);
        for (k, ((r, e1, e2), c2, g, per)) in modes.iter().zip(&res) {
            let m = k.map(|x| (x * l as f64 / (2.0 * PI)).round() as i64);
            let x = r.first / f;
            r1.push(x);
            dev = dev.max((x - (1.0 - f * c2)).abs());
            if r.first.abs() <= zero {
                spared += 1;
            }
            if r.first.abs() <= zero + *e1 {
                spared_r += 1;
            }
            e1max = e1max.max(*e1);
            e2max = e2max.max(*e2);
            println!("{} {} {} {} {} {:.12} {:.12} {:.12} {:.12} {:.6e} {:.6e} {:.6e}", place, m[0], m[1], m[2], per, g, c2, x, 1.0 - f * c2, r.second, r.g_h, r.g_h2);
        }
        let (mn, mx) = (r1.iter().cloned().fold(f64::INFINITY, f64::min), r1.iter().cloned().fold(0.0, f64::max));
        let mut groups: std::collections::BTreeMap<i64, Vec<(f64, f64, f64, f64)>> = Default::default();
        for ((r, e1, e2), _c2, g, _p) in &res {
            groups.entry((g * 1e9).round() as i64).or_default().push((r.first, r.second, *e1, *e2));
        }
        let spread = |sel: &dyn Fn(&(f64, f64, f64, f64)) -> f64| -> f64 {
            groups.values().map(|v| { let a: Vec<f64> = v.iter().map(sel).collect(); let lo = a.iter().cloned().fold(f64::INFINITY, f64::min); let hi = a.iter().cloned().fold(f64::NEG_INFINITY, f64::max); (hi - lo) / hi.abs().max(1e-300) }).fold(0.0, f64::max)
        };
        // the bar on a group's spread (hi - lo) / |hi|: the ratio rule with e(hi - lo) = 2 e, e(hi) = e; the largest over groups
        let spread_e = |sel: &dyn Fn(&(f64, f64, f64, f64)) -> (f64, f64)| -> f64 {
            groups.values().map(|v| { let a: Vec<(f64, f64)> = v.iter().map(sel).collect(); let lo = a.iter().map(|x| x.0).fold(f64::INFINITY, f64::min); let hi = a.iter().map(|x| x.0).fold(f64::NEG_INFINITY, f64::max); let e = a.iter().map(|x| x.1).fold(0.0, f64::max); e_ratio(hi - lo, 2.0 * e, hi.abs().max(1e-300), e) }).fold(0.0, f64::max)
        };
        let s1 = spread(&|x| x.0);
        let s2 = spread(&|x| x.1);
        let dep1 = (mx - mn) / mx;
        let sec: Vec<f64> = res.iter().map(|x| (x.0).0.second).collect();
        let smax = sec.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let smin = sec.iter().cloned().fold(f64::INFINITY, f64::min);
        let sabs = sec.iter().map(|x| x.abs()).fold(0.0, f64::max);
        let dep2 = (smax - smin) / sabs;
        println!("SUMMARY place {}: first/f in [{:.9}, {:.9}] (envelope [1 - f, 1] = [{:.9}, 1]); max |first/f - (1 - f cos^2)| = {:.3e}", place, mn, mx, 1.0 - f, dev);
        println!("SUMMARY place {}: spared (|Gamma_1| <= zero bar): {}", place, spared);
        println!("SUMMARY place {}: pattern dependence, first order (max-min)/max = {:.3e}, second order {:.3e} (distinct bar {:.3e})", place, dep1, dep2, distinct);
        println!("SUMMARY place {}: {} distinct g values; largest relative spread inside one g value: first order {:.3e}, second order {:.3e}", place, groups.len(), s1, s2);
        println!("SUMMARY place {}: Gamma_1 L = {:.6e} .. {:.6e}", place, mn * f * l as f64, mx * f * l as f64);
        let ex = e1max / f;
        println!("XR3BAR read-b place {} spared by the class-R rule (|first| <= zero + e_first): {}", place, spared_r);
        println!("XR3BAR read-b place {} first/f {:.3e} dev {:.3e} dep1 {:.3e} dep2 {:.3e} s1 {:.3e} s2 {:.3e} GammaL {:.3e} spared_margin {:.3e}",
                 place, ex, ex, e_ratio(mx - mn, 2.0 * ex, mx, ex), e_ratio(smax - smin, 2.0 * e2max, sabs, e2max),
                 spread_e(&|x| (x.0, x.2)), spread_e(&|x| (x.1, x.3)), e1max * l as f64,
                 r1.iter().map(|x| (x * f).abs() - zero).fold(f64::INFINITY, f64::min) - e1max);
    }
    println!("== TEST (b) items 4-5: the frozen triple and the fourth state, V-frame L = 32, place 0, d = +3");
    let l = 32;
    let f = 1.0 / (2.0 * l as f64);
    let fmodes: Vec<([f64; 3], &'static str)> = returning(l, false)
        .into_iter()
        .filter_map(|k| {
            let v = held_reads::group_velocity(false, k, 1e-6, 1.0);
            let per = frame_period_k(k);
            let cls = class_name(per, v);
            let sv = v[0] + v[1] + v[2];
            let tag = match cls {
                "8/16/32" if sv < -0.5 => Some("axis against"),
                "rest" => Some("rest"),
                "3/6" if sv > 1.0 => Some("3/6 with"),
                "3/6" if sv < -1.0 => Some("3/6 against (fourth)"),
                _ => None,
            };
            tag.map(|t| (k, t))
        })
        .collect();
    let subs = Carrier::Frame.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let res = par_map(&fmodes, threads, |(k, _)| {
        let blk = Block::new(l, *k, subs.clone(), 0, diag());
        let u = blk.band_plus().unwrap();
        let psi = block_vec(&blk, u, 0);
        rates_lane(lane, &blk, &psi, Channel::A, plane, H)
    });
    let mut by: std::collections::BTreeMap<&str, Vec<(f64, f64)>> = Default::default();
    let mut eby: std::collections::BTreeMap<&str, Vec<(f64, f64)>> = Default::default();
    for ((_, t), rx) in fmodes.iter().zip(&res) {
        by.entry(t).or_default().push((rx.r.first, rx.r.second));
        eby.entry(t).or_default().push((rx.e1, rx.e2));
    }
    for (t, v) in &by {
        let (a1, b1) = (v.iter().map(|x| x.0).fold(f64::INFINITY, f64::min), v.iter().map(|x| x.0).fold(f64::NEG_INFINITY, f64::max));
        let (a2, b2) = (v.iter().map(|x| x.1).fold(f64::INFINITY, f64::min), v.iter().map(|x| x.1).fold(f64::NEG_INFINITY, f64::max));
        println!("  {:>22}: {:>4} modes; first/f in [{:.9}, {:.9}]; second in [{:.6e}, {:.6e}]", t, v.len(), a1 / f, b1 / f, a2, b2);
        let e = &eby[t];
        println!("XR3BAR items class {} first/f {:.3e} second {:.3e}", t, e.iter().map(|x| x.0).fold(0.0, f64::max) / f, e.iter().map(|x| x.1).fold(0.0, f64::max));
    }
    let get = |t: &str| by.get(t).cloned().unwrap_or_default();
    let gete = |t: &str| eby.get(t).cloned().unwrap_or_default();
    let (ax, re, w36) = (get("axis against"), get("rest"), get("3/6 with"));
    let (eax, ere, ew36) = (gete("axis against"), gete("rest"), gete("3/6 with"));
    for (ord, sel) in [("first", 0usize), ("second", 1)] {
        let val = |x: &(f64, f64)| if sel == 0 { x.0 } else { x.1 };
        let (mut lo2, mut hi2, mut lo3, mut hi3) = (f64::INFINITY, f64::NEG_INFINITY, f64::INFINITY, f64::NEG_INFINITY);
        let mut hit = 0usize;
        let (mut eq2, mut eq3, mut margin) = (0.0f64, 0.0f64, f64::INFINITY);
        for (ai, a) in ax.iter().enumerate() {
            let ea = val(&eax[ai]);
            for (ri, r) in re.iter().enumerate() {
                let q2 = (val(r) / val(a)).powi(2);
                lo2 = lo2.min(q2);
                hi2 = hi2.max(q2);
                let e2 = 2.0 * (val(r) / val(a)).abs() * e_ratio(val(r), val(&ere[ri]), val(a), ea);
                eq2 = eq2.max(e2);
                for (wi, w) in w36.iter().enumerate() {
                    let q3 = (val(w) / val(a)).powi(2);
                    let e3 = 2.0 * (val(w) / val(a)).abs() * e_ratio(val(w), val(&ew36[wi]), val(a), ea);
                    // the distance of the pair (q2, q3) from the 0.5 % edges, less its bar: positive means the count cannot move
                    let m = ((q2 / 4.0 - 1.0).abs() - 0.005).abs() * 4.0 - e2;
                    let m3 = ((q3 / 22.3923 - 1.0).abs() - 0.005).abs() * 22.3923 - e3;
                    margin = margin.min(m.max(m3));
                    if (q2 / 4.0 - 1.0).abs() < 0.005 && (q3 / 22.3923 - 1.0).abs() < 0.005 {
                        hit += 1;
                    }
                }
            }
            for (wi, w) in w36.iter().enumerate() {
                let q3 = (val(w) / val(a)).powi(2);
                lo3 = lo3.min(q3);
                hi3 = hi3.max(q3);
                eq3 = eq3.max(2.0 * (val(w) / val(a)).abs() * e_ratio(val(w), val(&ew36[wi]), val(a), ea));
            }
        }
        println!("  frozen triple, {} order, Gamma^2 ratios: rest/axis in [{:.6}, {:.6}], (3/6 with)/axis in [{:.6}, {:.6}]; representative triples within 0.5% of 1:4:22.3923: {}", ord, lo2, hi2, lo3, hi3, hit);
        println!("XR3BAR items triple {} rest/axis {:.3e} with/axis {:.3e} hit_margin {:.3e}", ord, eq2, eq3, margin);
    }
    let fourth = get("3/6 against (fourth)");
    let efourth = gete("3/6 against (fourth)");
    let (mut fmin, mut fe) = (f64::INFINITY, 0.0);
    for (i, x) in fourth.iter().enumerate() {
        if x.0.abs() < fmin {
            fmin = x.0.abs();
            fe = efourth[i].0;
        }
    }
    println!("  fourth state: smallest |Gamma_1| = {:.6e} (zero bar {:.3e}): {}", fmin, zero, if fmin <= zero { "below" } else { "above" });
    println!("XR3BAR items fourth {:.3e}", fe);
}

fn stage_read_a(lane: &Lane, threads: usize, l: usize) {
    let phi = phi_floor();
    let (zero, distinct) = (100.0 * phi, 100.0 * phi);
    println!("== TEST (a), AS1 on V-C L = {}, place 0, d = +3 (box per MOVING_READ1_AMEND2)", l);
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let place = 0;
    let modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| held_reads::mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > held_reads::CONE_BAR
        })
        .collect();
    let m3 = 2 * l / 3;
    let m1 = l / 3;
    let sigma0 = plane.sigma(&subs, place, 0, l);
    let read_class = ((2.0 * sigma0).round() as i64).rem_euclid(3);
    let res = par_map(&modes, threads, |k| {
        let blk = Block::new(l, *k, subs.clone(), place, diag());
        let u = blk.band_plus().unwrap();
        let w = C::cis(2.0 * PI / 3.0);
        let mut out = [0.0f64; 3];
        let mut eout = [0.0f64; 3];
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let _ = w;
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            let rx = rates_lane(lane, &blk, &psi, Channel::A, plane, H);
            out[lc] = rx.r.first;
            if plant("XR-P24") && lc as i64 != read_class {
                // plant XR-P24 (amendment 4): the unread classes' Gamma_1 lifted to twice bar + e_row
                out[lc] = 2.0 * (100.0 * phi + rx.e1);
            }
            eout[lc] = rx.e1;
        }
        let n = blk.dim();
        let rv = rand_vec(n * n, 5);
        let shift = |rho: &[C]| -> Vec<C> {
            let nq = blk.qs.len();
            let mut o = vec![C::ZERO; n * n];
            for i in 0..nq {
                for j in 0..nq {
                    for s in 0..2 {
                        for t in 0..2 {
                            o[(2 * ((i + m1) % nq) + s) * n + 2 * ((j + m1) % nq) + t] = rho[(2 * i + s) * n + 2 * j + t];
                        }
                    }
                }
            }
            o
        };
        let mut a = shift(&rv);
        read_lane(lane, &blk, &mut a, Channel::A, sigma0, H);
        let mut b = rv.clone();
        read_lane(lane, &blk, &mut b, Channel::A, sigma0, H);
        let b = shift(&b);
        let cov = vdiff(&a, &b) / vnorm(&rv);
        let ph = phi_lane(lane, &blk, sigma0);
        let off = (ph[0] * ph[m1].conj()).abs().min((ph[m1] * ph[2 * m1].conj()).abs());
        (out, cov, off, eout)
    });
    let mut n_one = 0;
    let mut covw: f64 = 0.0;
    let mut offmin = f64::INFINITY;
    let (mut gmin, mut gmax) = (f64::INFINITY, 0.0f64);
    let mut zmax: f64 = 0.0;
    let (mut emain, mut eone_margin) = (0.0f64, f64::INFINITY);
    let (mut n_one_r, mut zr_val, mut zr_e) = (0usize, 0.0f64, 0.0f64);
    for (r, cov, off, e) in &res {
        covw = covw.max(*cov);
        offmin = offmin.min(*off);
        let others: Vec<f64> = (0..3).filter(|c| *c as i64 != read_class).map(|c| r[c]).collect();
        let main = r[read_class as usize];
        let ok = main > distinct && others.iter().all(|x| x.abs() <= zero) && (others[0] - others[1]).abs() <= zero;
        if ok {
            n_one += 1;
        }
        gmin = gmin.min(main);
        gmax = gmax.max(main);
        zmax = zmax.max(others[0].abs()).max(others[1].abs());
        emain = emain.max(e[read_class as usize]);
        // amendment 4's class-R rule: each unread class within zero + its own e_first; the read class above distinct + e_first
        let oth: Vec<usize> = (0..3).filter(|c| *c as i64 != read_class).collect();
        if main > distinct + e[read_class as usize] && oth.iter().all(|&c| r[c].abs() <= zero + e[c]) {
            n_one_r += 1;
        }
        for &c in &oth {
            if r[c].abs() > zr_val {
                zr_val = r[c].abs();
                zr_e = e[c];
            }
        }
        eone_margin = eone_margin.min(main - distinct - e[read_class as usize]);
    }
    println!("modes off the cone: {}; the plane's class 2 sigma mod 3 = {}", modes.len(), read_class);
    println!("AS1 (i): max ||R(F rho F^dag) - F R(rho) F^dag|| / ||rho|| = {:.3e} (zero bar {:.3e}) -> {}", covw, zero, covw <= zero);
    println!("AS1 (ii): smallest copy-basis off-diagonal |<copy|P_on|copy'>| = {:.6e} (f = {:.6e}; distinct bar {:.3e}) -> {}", offmin, 1.0 / (2.0 * l as f64), distinct, offmin > distinct);
    println!("AS1 (iii): modes with class rates (Gamma, 0, 0): {} of {}; read class Gamma_1 in [{:.6e}, {:.6e}]; largest |Gamma_1| of the other two classes {:.3e}", n_one, modes.len(), gmin, gmax, zmax);
    println!("XR3BAR read-a (iii) count by the class-R rule {} of {}; largest unread |Gamma_1| {:.3e}, bare bar {:.3e}, ratio {:.3}, e_row {:.3e}, bar + e_row {:.3e}", n_one_r, modes.len(), zr_val, zero, zr_val / zero, zr_e, zero + zr_e);
    println!("XR3BAR read-a (i) value {:.3e}, bare bar {:.3e}, ratio {:.3e}, e_row 2.8e-14, bar + e_row {:.3e}", covw, zero, covw / zero, zero + 2.8e-14);
    println!("XR3BAR read-a (ii) {:.3e} (iii) Gamma_1 {:.3e} main_margin {:.3e}", 16.0 * f64::EPSILON / 2.0 * (1.0 / (2.0 * l as f64)) * 2.0, emain, eone_margin);
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let opt = |n: &str| a.iter().position(|x| x == n).map(|i| a[i + 1].clone());
    let stage = a[1].clone();
    let threads: usize = a[2].parse().unwrap();
    let lane = Lane::load(&opt("--table").expect("--table"));
    match stage.as_str() {
        "read-a" => stage_read_a(&lane, threads, a.get(3).and_then(|s| s.parse().ok()).unwrap_or(12)),
        "read-b" => stage_read_b(&lane, threads),
        _ => panic!("stages: read-a read-b"),
    }
    let miss = lane.missing.lock().unwrap();
    if !miss.is_empty() {
        let mut uniq: Vec<&String> = miss.iter().collect();
        uniq.sort();
        uniq.dedup();
        let mut f = std::fs::File::create(opt("--missing").expect("--missing")).unwrap();
        for r in &uniq {
            writeln!(f, "{:x} {}", key(r), r).unwrap();
        }
        eprintln!("mr1x: {} requests missing", uniq.len());
        std::process::exit(3);
    }
}

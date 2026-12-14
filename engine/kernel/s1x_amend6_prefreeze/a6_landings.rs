//! Scratch for SPEC_S1X amendment 6 (draft, as revised after review6): every plant landed on the referee in KERNEL mode (`walkr`,
//! `ApiR`), the mode XA1 and XA3 compare in, off every staked point. Not committed; built in a detached scratch worktree of
//! `kernel/s1x-build` at b360cf02 as `holon-kernel-ref/examples/a6_landings.rs`.
//! `sxr_axis` is simulated as the amendment specifies `ApiR::sxr_axis`: refused (+1, 0, nothing changed) with no block or a
//! component not finite; else `block.n_axis <- n`, `block.sn <- pauli_dot(n)`, `out_ok <- false`, return 1.
use holon_kernel_ref::walkr::record::{carriers, ApiR};
use holon_kernel_ref::walkr::{beat_from_n, block_vec, pauli_dot, Mode, C};
use std::f64::consts::PI;

const L: i32 = 9;
const PLACE: i32 = 1;
const H: f64 = 3.0 / 512.0;
const EPS: f64 = 3e-3;
const T: usize = 64;
const PROBE: usize = 40; // the period at which sxr_deriv + pinout and sxr_branch + pinvec are read

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant { Clean, Skip32, Sign, OffByOne, ZeroRho, Swap, StaleDeriv, StaleBranch, Eps0Axis, Eps0Plain }

fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 { (a[0] * b[0] + a[1] * b[1]) + a[2] * b[2] }

fn turned(n0: [f64; 3], w: [f64; 3], eps: f64, t: f64) -> [f64; 3] {
    let th = eps * t;
    let (sn, c) = th.sin_cos();
    let wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
    let wd = dot3(w, n0);
    [0, 1, 2].map(|i| n0[i] * c + wxn[i] * sn + (w[i] * wd) * (1.0 - c))
}

fn sxr_axis(api: &mut ApiR, n: [f64; 3], clear_out: bool, check: bool, store_first: bool) -> i32 {
    if store_first {
        if let Some(b) = api.block.as_mut() { b.n_axis = n; b.sn = pauli_dot(n); }
    }
    if api.block.is_none() || (check && n.iter().any(|x| !x.is_finite())) {
        api.refusals += 1;
        return 0;
    }
    let b = api.block.as_mut().unwrap();
    b.n_axis = n;
    b.sn = pauli_dot(n);
    if clear_out { api.out_ok = false; }
    1
}

fn pinax(api: &ApiR) -> String {
    match &api.block { Some(b) => format!("{:016x} {:016x} {:016x}", b.n_axis[0].to_bits(), b.n_axis[1].to_bits(), b.n_axis[2].to_bits()), None => "0".into() }
}

fn up_along(v: [f64; 3]) -> [C; 2] {
    let (x, y, z) = (v[0], v[1], v[2]);
    let s = (2.0 * (1.0 + z)).sqrt();
    [C::new((1.0 + z) / s, 0.0), C::new(x / s, y / s)]
}

fn sigma2_of(subs: &[(usize, f64)], b: usize) -> i32 {
    // moving_read::Plane { c: 0.0, d: 1.0 }.sigma(subs, PLACE, b, L): (c + d / 3.0 * s).rem_euclid(L), s = front_period b + front_partial(place)
    let s = front(subs, subs.len()) * b as f64 + front(subs, PLACE as usize);
    let sigma = (0.0 + 1.0 / 3.0 * s).rem_euclid(L as f64);
    let s2 = (2.0 * sigma).round();
    assert!(s2 == 2.0 * sigma, "2 sigma not an integer");
    s2 as i32
}
/// moving_read::front_partial: the sum of size / 2 over the first `j` sub-steps.
fn front(subs: &[(usize, f64)], j: usize) -> f64 { subs.iter().take(j).map(|t| t.1 / 2.0).sum() }

/// One record: returns per period (pinrho, fid bits), plus the probe pins (pinout, pinvec).
fn record(mode: Mode, k: [f64; 3], lc: usize, w: [f64; 3], plant: Plant) -> (Vec<(u64, u64)>, (u64, u64)) {
    let vc = carriers()[4].1.clone();
    let subs: Vec<(usize, f64)> = vc.iter().map(|(a, s)| (*a as usize, *s)).collect();
    let n0 = [1.0 / 3f64.sqrt(); 3];
    let mut api = ApiR::new(mode);
    for (i, x) in vc.iter().enumerate() { api.subs_mem[i] = *x; }
    assert!(api.sxr_subs(vc.len() as i32) == 1);
    assert!(api.sxr_block(L, k, PLACE, n0) == 1);
    let q = beat_from_n(Mode::Platform, &subs, k, PLACE as f64);
    let v = [q[1], q[2], q[3]];
    let vn = dot3(v, v).sqrt();
    let u = up_along([v[0] / vn, v[1] / vn, v[2] / vn]);
    let n = api.n;
    let m3 = 2 * L as usize / 3;
    let mut psi = vec![C::new(0.0, 0.0); n];
    for r in 0..3 {
        let ph = C::new((-2.0 * PI / 3.0 * (lc * r) as f64).cos(), (-2.0 * PI / 3.0 * (lc * r) as f64).sin());
        let qi = (r * m3) % (2 * L as usize);
        let bv = block_vec(n, u, qi);
        for i in 0..n { psi[i] = C::new(psi[i].re + (ph.re * bv[i].re - ph.im * bv[i].im), psi[i].im + (ph.re * bv[i].im + ph.im * bv[i].re)); }
    }
    let nn = psi.iter().map(|c| c.re * c.re + c.im * c.im).sum::<f64>().sqrt();
    for x in psi.iter_mut() { *x = x.scale(1.0 / nn); }
    api.vec = psi.clone();
    assert!(api.sxr_pure() == 1);
    let (eps, ww) = match plant { Plant::Eps0Axis | Plant::Eps0Plain => (0.0, w), _ => (EPS, w) };
    let mut out = Vec::new();
    let mut probe = (0u64, 0u64);
    for b in 0..T {
        let tt = b as f64;
        let ax = match plant {
            Plant::Sign => Some(turned(n0, ww, eps, -tt)),
            Plant::OffByOne => Some(turned(n0, ww, eps, tt + 1.0)),
            Plant::Skip32 if b == 32 => None,
            Plant::Eps0Axis => Some(n0),
            Plant::Eps0Plain => None,
            Plant::Swap => { let a = turned(n0, ww, eps, tt); Some([a[0], a[2], a[1]]) }
            _ => Some(turned(n0, ww, eps, tt)),
        };
        if let Some(a) = ax {
            assert!(sxr_axis(&mut api, a, true, true, false) == 1);
            if plant == Plant::ZeroRho { for x in api.rho.iter_mut() { *x = C::new(0.0, 0.0); } }
        }
        let s2 = sigma2_of(&subs, b);
        assert!(api.sxr_read(0, s2, H) == 1);
        assert!(api.sxr_walk() == 1);
        out.push((api.rho_digest(), api.sxr_fid().to_bits()));
        if b == PROBE {
            let cur = api.block.as_ref().unwrap().sn;
            if plant == Plant::StaleDeriv { api.block.as_mut().unwrap().sn = pauli_dot(n0); }
            assert!(api.sxr_deriv(0, s2) == 1);
            api.block.as_mut().unwrap().sn = cur;
            let od = api.out_digest();
            if plant == Plant::StaleBranch { api.block.as_mut().unwrap().sn = pauli_dot(n0); }
            assert!(api.sxr_branch(1, s2, H) == 1);
            api.block.as_mut().unwrap().sn = cur;
            let vd = holon_kernel_ref::walkx::scripts::fnv(api.vec.iter().flat_map(|c| [c.re, c.im]));
            probe = (od, vd);
            api.vec = psi.clone();
        }
    }
    (out, probe)
}

fn main() {
    let mode = Mode::Kernel;
    let vc = carriers()[4].1.clone();
    let subs: Vec<(usize, f64)> = vc.iter().map(|(a, s)| (*a as usize, *s)).collect();
    let modes: Vec<[f64; 3]> = (0..(L * L * L) as usize)
        .map(|i| { let (a, b, c) = (i / 81, (i / 9) % 9, i % 9); [2.0 * PI * a as f64 / L as f64, 2.0 * PI * b as f64 / L as f64, 2.0 * PI * c as f64 / L as f64] })
        .filter(|k| { let q = beat_from_n(Mode::Platform, &subs, *k, PLACE as f64); dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > 1e-9 })
        .take(3).collect();
    let r14 = 14f64.sqrt();
    let r5 = 5f64.sqrt();
    let dirs = [("(1,2,-3)/sqrt14", [1.0 / r14, 2.0 / r14, -3.0 / r14]), ("(2,1,0)/sqrt5", [2.0 / r5, 1.0 / r5, 0.0])];
    println!("=== SPEC_S1X amendment 6 landings, KERNEL mode (walkr ApiR), L = 9, place 1, V-C, d = +1, h = 3/512, {} periods, eps = 3e-3; 3 modes x 3 class states per direction", T);
    for (dn, w) in dirs {
        let n0 = [1.0 / 3f64.sqrt(); 3];
        let wd = dot3(w, n0);
        let sym = (0..T).filter(|&t| { let a = turned(n0, w, EPS, t as f64); a[1].to_bits() == a[2].to_bits() }).count();
        println!("-- turn about {}: wd = {:e}; n1 == n2 in every bit at {} of {} beats", dn, wd, sym, T);
        for plant in [Plant::Skip32, Plant::Sign, Plant::OffByOne, Plant::ZeroRho, Plant::Swap, Plant::StaleDeriv, Plant::StaleBranch, Plant::Eps0Axis] {
            let (mut hit, mut firsts, mut fidhit) = (0usize, Vec::new(), 0usize);
            let (mut out_hit, mut vec_hit) = (0usize, 0usize);
            for (mi, k) in modes.iter().enumerate() {
                for lc in 0..3 {
                    let (base, bp) = if plant == Plant::Eps0Axis { record(mode, *k, lc, w, Plant::Eps0Plain) } else { record(mode, *k, lc, w, Plant::Clean) };
                    let (pl, pp) = record(mode, *k, lc, w, plant);
                    let first = (0..T).find(|&t| base[t].0 != pl[t].0);
                    if first.is_some() { hit += 1; firsts.push(first.unwrap()); }
                    if (0..T).any(|t| base[t].1 != pl[t].1) { fidhit += 1; }
                    if bp.0 != pp.0 { out_hit += 1; } if bp.1 != pp.1 { vec_hit += 1; }
                    let _ = mi;
                }
            }
            let (fmin, fmax) = (firsts.iter().min().cloned(), firsts.iter().max().cloned());
            println!("  {:?}: pinrho differs in {} of 9 records (first period {:?}..{:?}); fidelity differs in {} of 9; at period {}: pinout differs in {} of 9, pinvec (after sxr_branch(1)) in {} of 9",
                plant, hit, fmin, fmax, fidhit, PROBE, out_hit, vec_hit);
        }
    }
    // the refuse line and its plants: (clear_out, check, store_first)
    println!("-- the refuse script (kernel mode): before a block; n1 = NaN, n2 = +inf, n0 = -inf after a block; then deriv, axis, fid_out");
    for (name, clear, check, first) in [("clean", true, true, false), ("XA-P5 out_ok not cleared", false, true, false), ("XA-P8 no finiteness test", true, false, false), ("XA-P9 stores before the checks", true, true, true)] {
        let mut api = ApiR::new(mode);
        let mut line = String::new();
        let r0 = sxr_axis(&mut api, [0.0, 0.0, 1.0], clear, check, first);
        line += &format!(" before block -> {} (refusals {}), pinax {};", r0, api.refusals, pinax(&api));
        for (i, x) in vc.iter().enumerate() { api.subs_mem[i] = *x; }
        api.sxr_subs(vc.len() as i32);
        let k = [0.7, 1.9, 2.3];
        api.sxr_block(L, k, PLACE, [0.0, 0.6, 0.8]);
        api.vec = block_vec(api.n, [C::new(1.0, 0.0), C::new(0.0, 0.0)], 2);
        api.sxr_pure();
        for bad in [[0.6, f64::NAN, 0.8], [0.6, 0.0, f64::INFINITY], [f64::NEG_INFINITY, 0.0, 0.8]] {
            let r = sxr_axis(&mut api, bad, clear, check, first);
            line += &format!(" {:?} -> {} (refusals {}), pinax {};", bad, r, api.refusals, pinax(&api));
        }
        api.sxr_read(0, 6, H);
        line += &format!(" read then pinrho {:016x};", api.rho_digest());
        api.sxr_deriv(0, 6);
        let ra = sxr_axis(&mut api, [0.6, 0.0, 0.8], clear, check, first);
        let fo = api.sxr_fid_out();
        line += &format!(" deriv, axis -> {}, fid_out -> {:e} (refusals {})", ra, fo, api.refusals);
        println!("  {}:{}", name, line);
    }
}

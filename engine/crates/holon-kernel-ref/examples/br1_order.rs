//! Campaign 131, BREAK-RANK-ONE-1 amendment 3, finding (b): the instrument of the fidelity's order-blindness (walkr, kernel mode).
//! usage:
//!   br1_order <L> grid                 every k on (2 pi / L) Z^3, components over [0, 8 pi): the beat's q0; counts the points that are
//!                                      neither a half-turn (q0 = 0) nor on the cone (|q0| = 1)
//!   br1_order <L> modes 1              AS1's modes off the cone, at every copy q of the block: the largest |q0|
//!   br1_order <L> <mode> <beats> [<s2> [r|n]]
//!       class 0's fidelity with plane A read on the diagonal axis and then with spin axis e_1 (AB), and in the other order (BA); the
//!       plane: AS1's (no <s2>), a constant <s2>, or a pseudo-random one (-1: s2 a multiple of 3; -2: any s2); r reverses the schedule
//!       in time, n negates it. Prints F_BA at beats 8, 32, 63, the largest |F_AB - F_BA|, the largest |F_AB(U) - F_BA(U dag)| (the
//!       adjoint identity with the schedule unreversed), and ||RHO_AB - RHO_BA||_F at the end
use holon_kernel_ref::walkr::record::carriers;
use holon_kernel_ref::walkr::{beat_from_n, block_vec, m2_dag, Block, Channel, Mode, C};
use std::f64::consts::PI;
fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 { (a[0] * b[0] + a[1] * b[1]) + a[2] * b[2] }
fn up_along(v: [f64; 3]) -> [C; 2] { let (x, y, z) = (v[0], v[1], v[2]); let s = (2.0 * (1.0 + z)).sqrt(); [C::new((1.0 + z) / s, 0.0), C::new(x / s, y / s)] }
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let l: usize = a[1].parse().unwrap();
    if a[2] == "grid" {
        let vc = carriers()[4].1.clone();
        let su: Vec<(usize, f64)> = vc.iter().map(|(x, s)| (*x as usize, *s)).collect();
        let g = 4 * l; let mut mx: f64 = 0.0; let mut nz = 0;
        for i in 0..g * g * g { let k = [2.0 * PI * (i / (g * g)) as f64 / l as f64, 2.0 * PI * ((i / g) % g) as f64 / l as f64, 2.0 * PI * (i % g) as f64 / l as f64]; let q = beat_from_n(Mode::Platform, &su, k, 0.0); mx = mx.max(q[0].abs()); if q[0].abs() > 1e-12 && q[0].abs() < 1.0 - 1e-12 { nz += 1; } }
        println!("L {}: k over (2 pi / L) Z^3, every component over [0, 8 pi): {} points; largest |q0| {:.3e}; points with 1e-12 < |q0| < 1 - 1e-12 (neither a half-turn nor on the cone): {}", l, g * g * g, mx, nz);
        return;
    }
    let mi: usize = a[2].parse().unwrap_or(0);
    let beats: usize = a[3].parse().unwrap();
    let s2const: Option<i32> = a.get(4).map(|x| x.parse().unwrap());
    let vc = carriers()[4].1.clone();
    let su: Vec<(usize, f64)> = vc.iter().map(|(x, s)| (*x as usize, *s)).collect();
    let ks: Vec<[f64; 3]> = (0..l * l * l).map(|i| { let (x, y, z) = (i / (l * l), (i / l) % l, i % l); [2.0 * PI * x as f64 / l as f64, 2.0 * PI * y as f64 / l as f64, 2.0 * PI * z as f64 / l as f64] })
        .filter(|k| { let q = beat_from_n(Mode::Kernel, &su, *k, 0.0); dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > 1e-12 }).collect();
    if a[2] == "modes" { let mut mx: f64 = 0.0; for k in &ks { for m in 0..2 * l { let q = 2.0 * PI * m as f64 / l as f64; let b = beat_from_n(Mode::Kernel, &su, [k[0] + q, k[1] + q, k[2] + q], 0.0); mx = mx.max(b[0].abs()); } } println!("L {}: {} modes off the cone, x {} copies q: largest |q0| {:.3e}", l, ks.len(), 2 * l, mx); return; }
    let k = ks[mi];
    let diag = [1.0 / 3f64.sqrt(); 3];
    let mut blk = Block::new(Mode::Kernel, l, k, su.clone(), 0, diag);
    let n = blk.dim();
    // B_m's rotation: cos of half angle, per m
    let q0s: Vec<String> = (0..2 * l).map(|m| { let q = beat_from_n(Mode::Kernel, &su, [k[0] + blk.qs[m], k[1] + blk.qs[m], k[2] + blk.qs[m]], 0.0); format!("{:.3}", q[0]) }).collect();
    println!("L {} mode {} k {:?}; q0 per m: {}", l, mi, k, q0s.join(" "));
    let q = beat_from_n(Mode::Kernel, &su, k, 0.0);
    let v = [q[1], q[2], q[3]]; let vn = dot3(v, v).sqrt();
    let u = up_along([v[0] / vn, v[1] / vn, v[2] / vn]);
    let m3 = 2 * l / 3;
    let mut psi = vec![C::ZERO; n];
    for r in 0..3 { let bv = block_vec(n, u, (r * m3) % (2 * l)); for i in 0..n { psi[i] = psi[i] + bv[i]; } }
    let nn = psi.iter().map(|c| c.re * c.re + c.im * c.im).sum::<f64>().sqrt();
    let psi: Vec<C> = psi.into_iter().map(|x| x.scale(1.0 / nn)).collect();
    let h = 2.0 / 512.0;
    // schedule: AS1's plane, or a constant, or (arg 4 = -1, -3) a pseudo-random plane with s2 a multiple of 3 (or any s2)
    let mut st: u64 = 0x9e3779b97f4a7c15;
    let rnd: Vec<i32> = (0..beats).map(|_| { st ^= st << 13; st ^= st >> 7; st ^= st << 17; (st % (2 * l as u64)) as i32 }).collect();
    let sched: Vec<i32> = (0..beats).map(|b| match s2const { Some(-1) => (rnd[b] / 3 * 3) % (2 * l as i32), Some(-2) => rnd[b], Some(c) => c, None => ((2 * ((27 * b) % l)) % (2 * l)) as i32 }).collect();
    let rev = a.get(5).map(|x| x == "r").unwrap_or(false);
    let neg = a.get(5).map(|x| x == "n").unwrap_or(false);
    let s2 = |b: usize| -> i32 { let x = if rev { sched[beats - 1 - b] } else { sched[b] }; if neg { (2 * l as i32 - x) % (2 * l as i32) } else { x } };
    let full: Vec<i32> = (0..beats).map(|b| s2(b)).collect();
    let run_on = |blk: &mut Block, ab: bool, dag: bool, sc: &[i32]| -> (Vec<f64>, Vec<C>) {
        let saved = blk.bq.clone();
        if dag { blk.bq = blk.bq.iter().map(m2_dag).collect(); }
        let mut rho = blk.pure_vec(&psi);
        let mut f = vec![];
        for b in 0..sc.len() {
            let s = sc[b];
            if ab { blk.read(&mut rho, Channel::A, s, h); blk.set_axis([1.0, 0.0, 0.0]); blk.read(&mut rho, Channel::A, s, h); blk.set_axis(diag); }
            else { blk.set_axis([1.0, 0.0, 0.0]); blk.read(&mut rho, Channel::A, s, h); blk.set_axis(diag); blk.read(&mut rho, Channel::A, s, h); }
            blk.walk(&mut rho);
            f.push(blk.fidelity_vec(&rho, &psi));
        }
        blk.bq = saved;
        (f, rho)
    };
    let run = |blk: &mut Block, ab: bool, dag: bool| run_on(blk, ab, dag, &full);
    let (fab, rab) = run(&mut blk, true, false);
    let (fba, rba) = run(&mut blk, false, false);
    let (fbad, _) = run(&mut blk, false, true);
    let dmax = fab.iter().zip(&fba).map(|(x, y)| (x - y).abs()).fold(0.0, f64::max);
    let ddag = fab.iter().zip(&fbad).map(|(x, y)| (x - y).abs()).fold(0.0, f64::max);
    // the adjoint identity as proved: F_AB(t; s_1 .. s_t, U) = F_BA(t; s_t .. s_1, U dag), at t = 8, 32 and beats
    let mut idt = 0.0f64;
    for t in [8usize, 32, beats] {
        if t > beats { continue; }
        let revp: Vec<i32> = full[..t].iter().rev().cloned().collect();
        let (fr, _) = run_on(&mut blk, false, true, &revp);
        idt = idt.max((fab[t - 1] - fr[t - 1]).abs());
    }
    println!("  the adjoint identity F_AB(t; s, U) = F_BA(t; rev s, U dag) at t = 8, 32, {}: largest difference {:.3e}", beats, idt);
    let drho = rab.iter().zip(&rba).map(|(x, y)| { let d = *x - *y; d.re * d.re + d.im * d.im }).sum::<f64>().sqrt();
    println!("  F_BA at beats 8, 32, 63: {:.15e} {:.15e} {:.15e}", fba[8], fba[32], fba[63]);
    println!("  max |F_AB - F_BA| {:.3e}; max |F_AB(U) - F_BA(U dag)| {:.3e}; ||RHO_AB - RHO_BA||_F at the end {:.3e}", dmax, ddag, drho);
}

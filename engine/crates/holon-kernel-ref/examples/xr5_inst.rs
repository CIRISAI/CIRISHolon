//! SPEC_S1X amendment 2 XR5 (reported, decides no letter): the instrument's rate on the pinned workload. One period of V-C (start 0),
//! place 0, channel A, `h = 2/512`, the plane `c = 0, d = +3` at period 0 (`sigma = 0`), at `L` over `nblk` blocks of drawn `k`
//! (splitmix64, the same draws as the device's bench), each period `read`, `walk`, `fidelity_vec`, through the frozen crate's
//! `par_map` on `threads` threads, in passes until `min_seconds`. Prints blocks-periods a second.
//! usage: xr5_inst <L> <nblk> <min_seconds> <threads>
use mr1_frozen::held_reads::par_map;
use mr1_frozen::moving_read::{Block, Carrier, Channel, C};
use std::sync::Mutex;
use std::time::Instant;

fn sm64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9e3779b97f4a7c15);
    x = (x ^ (x >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94d049bb133111eb);
    x ^ (x >> 31)
}
/// block b's momentum: three draws in [0, 2 pi)
pub fn k_of(b: u64) -> [f64; 3] {
    let u = |j: u64| (sm64(0x5358_2026 ^ (b << 8) ^ j) >> 11) as f64 / (1u64 << 53) as f64 * 2.0 * std::f64::consts::PI;
    [u(0), u(1), u(2)]
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let l: usize = a[1].parse().unwrap();
    let nblk: usize = a[2].parse().unwrap();
    let mins: f64 = a[3].parse().unwrap();
    let threads: usize = a[4].parse().unwrap();
    let h = 2.0 / 512.0;
    let subs = Carrier::Vc { start: 0 }.subs();
    let blocks: Vec<Block> = (0..nblk).map(|b| Block::new(l, k_of(b as u64), subs.clone(), 0, [0.0, 0.0, 1.0])).collect();
    let n = 4 * l;
    let mut psi = vec![C::new(0.0, 0.0); n];
    psi[0] = C::new(1.0, 0.0);
    let rhos: Vec<Mutex<Vec<C>>> = blocks.iter().map(|b| Mutex::new(b.pure_vec(&psi))).collect();
    let idx: Vec<usize> = (0..nblk).collect();
    let t0 = Instant::now();
    let mut passes = 0u64;
    let mut acc = 0.0;
    while t0.elapsed().as_secs_f64() < mins {
        let f = par_map(&idx, threads, |&b| {
            let mut rho = rhos[b].lock().unwrap();
            blocks[b].read(&mut rho, Channel::A, 0.0, h);
            blocks[b].walk(&mut rho);
            blocks[b].fidelity_vec(&rho, &psi)
        });
        acc += f.iter().sum::<f64>();
        passes += 1;
    }
    let dt = t0.elapsed().as_secs_f64();
    println!("xr5_inst L {} blocks {} threads {} passes {} seconds {:.3} rate {:.4e} block-periods/s (checksum {:.6e})", l, nblk, threads, passes, dt, (nblk as f64) * passes as f64 / dt, acc);
}

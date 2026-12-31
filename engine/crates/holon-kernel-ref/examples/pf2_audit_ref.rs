//! PRICE-FORM-2 amendment 3: the referee's half of G-AUDIT for a cell computed on the certified WASM kernel. The kernel
//! is the production path there, so L2G7's two comparisons (every direction's volume; the sampled directions' 24
//! partials) are made against this second implementation, `holon_kernel_ref::beat2` in kernel mode, in bits.
//!
//! usage: pf2_audit_ref <kind> <mask> <offset> <m,ng,panel,ngi,mw,ngw,rk,fk> <s> <out.bin> [threads] [--plant wg10ulp]
//! writes f64 little-endian: `vol_dir(d)` for every d in rising order, then for each d = s + 1009 i the 26 values
//! d, 24 partials, count. Prints one line with the counts.
use holon_kernel_ref::beat2::{Beat2, RefPlant, Rule, Trig};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

fn par(n: usize, w: usize, th: usize, b: &Beat2, f: impl Fn(&mut Beat2, usize, &mut [f64]) + Sync) -> Vec<f64> {
    let mut out = vec![0.0f64; n * w];
    let chunk = n.div_ceil(th * 64).max(1);
    {
        let slots: Vec<Mutex<&mut [f64]>> = out.chunks_mut(chunk * w).map(Mutex::new).collect();
        let next = AtomicUsize::new(0);
        std::thread::scope(|s| {
            for _ in 0..th {
                s.spawn(|| {
                    let mut k = b.clone();
                    loop {
                        let c = next.fetch_add(1, Ordering::Relaxed);
                        if c >= slots.len() {
                            break;
                        }
                        for (i, o) in slots[c].lock().unwrap().chunks_mut(w).enumerate() {
                            f(&mut k, c * chunk + i, o);
                        }
                    }
                });
            }
        });
    }
    out
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let i = |k: usize| a[k].parse::<i32>().unwrap();
    let r: Vec<f64> = a[3].split(',').map(|x| x.parse().unwrap()).collect();
    let u = |k: usize| r[k] as usize;
    let plant = if a.iter().any(|x| x == "wg10ulp") { RefPlant::Wg10Ulp } else { RefPlant::None };
    let mut b = Beat2::with_plant(Trig::Kernel, plant);
    assert_eq!(b.world(i(0), i(1), i(2)), 1);
    assert_eq!(b.rule2(Rule::eight(u(0), u(1), r[2], u(3), u(4), u(5), r[6] as i32, r[7] as i32)), 1);
    let (s, th) = (a[4].parse::<usize>().unwrap(), a.get(6).and_then(|x| x.parse().ok()).unwrap_or(4));
    let nd = b.ndir();
    let ns = if s < nd { (nd - 1 - s) / 1009 + 1 } else { 0 };
    let mut out = par(nd, 1, th, &b, |k, d, o| o[0] = k.vol_dir(d as i64));
    out.extend(par(ns, 26, th, &b, |k, j, o| {
        let d = s + 1009 * j;
        let (p, c) = k.dir(d as i64);
        o[0] = d as f64;
        o[1..25].copy_from_slice(&p);
        o[25] = c as f64;
    }));
    std::fs::write(&a[5], out.iter().flat_map(|x| x.to_le_bytes()).collect::<Vec<u8>>()).unwrap();
    println!("ndir {nd} nrad {} sampled {ns}", b.nrad());
}

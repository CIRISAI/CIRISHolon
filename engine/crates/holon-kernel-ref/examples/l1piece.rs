//! The campaign's pieces through the L1 referee (`engine/kernel/SPEC_L1.md`), for LORENTZ-1Q.
//! `l1piece PTS <mode> <images>`: the point script's 256 uniform points and the referee's eight values at each.
//! `l1piece A <mu> <images> <tol> <rminfac> <mind>`: `A(mu) = -D / (z - 1)`, the tolerance `tol` on the piece.
//! `l1piece B <j> <mu> <images> <tol> <rminfac> <mind>`: `B_j(mu)`, the tolerance on the piece.
//! `l1piece T <mode 2|3> <m> <tol> <rminfac> <mind>`: the test function's mean over the zone.
//! Each prints the settings a second lane needs (`z`, `p`, `t0`, `t1`, `nslab`, `v_j`) in 17 digits. `LORENTZ3_THREADS` threads.
use holon_kernel_ref::atom4::exp_k;
use holon_kernel_ref::loop1::{constant, Loop1};
use std::f64::consts::{FRAC_PI_2, PI};
use std::sync::atomic::{AtomicI32, Ordering};

fn threads() -> usize {
    std::env::var("LORENTZ3_THREADS").ok().and_then(|v| v.parse::<usize>().ok()).filter(|&t| t >= 1).unwrap_or(8)
}

struct Gen(u64);
impl Gen {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

/// Sum of `OUT` over every base box in id order, with the box and capped counts.
fn sum_boxes(lp: &Loop1) -> ([f64; 8], i64, i64) {
    let nb = 192 * lp.nslab;
    let next = AtomicI32::new(0);
    let parts: Vec<Vec<(i32, [f64; 8], i64, i64)>> = std::thread::scope(|s| {
        let hs: Vec<_> = (0..threads())
            .map(|_| {
                let mut l = lp.clone();
                let next = &next;
                s.spawn(move || {
                    let mut v = Vec::new();
                    loop {
                        let id = next.fetch_add(1, Ordering::SeqCst);
                        if id >= nb {
                            break;
                        }
                        let (o, b, c) = l.base(id);
                        v.push((id, o, b, c));
                    }
                    v
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().expect("a worker panicked")).collect()
    });
    let mut slots: Vec<Option<([f64; 8], i64, i64)>> = vec![None; nb as usize];
    for part in parts {
        for (id, o, b, c) in part {
            slots[id as usize] = Some((o, b, c));
        }
    }
    if std::env::var("L1PIECE_HIST").is_ok() {
        // Where the boxes are: per slab (the radius) and per cube (which of the eight points), to stderr.
        let ns = lp.nslab as usize;
        let (mut sb, mut sc) = (vec![0i64; ns], vec![0i64; ns]);
        let (mut cb, mut cc) = ([0i64; 8], [0i64; 8]);
        for (id, sl) in slots.iter().enumerate() {
            let (_, b, c) = sl.expect("every id was run");
            sb[id % ns] += b;
            sc[id % ns] += c;
            cb[id / ns / 24] += b;
            cc[id / ns / 24] += c;
        }
        for k in 0..ns {
            eprintln!("hist slab {k} boxes {} capped {}", sb[k], sc[k]);
        }
        for k in 0..8 {
            eprintln!("hist cube {k} boxes {} capped {}", cb[k], cc[k]);
        }
    }
    let mut tot = [0.0f64; 8];
    let (mut boxes, mut capped) = (0i64, 0i64);
    for sl in slots {
        let (o, b, c) = sl.expect("every id was run");
        for n in 0..8 {
            tot[n] += o[n];
        }
        boxes += b;
        capped += c;
    }
    (tot, boxes, capped)
}

/// `t0`, `t1`, `nslab` of the regulator `mu` with `rmin = rminfac * mu`.
fn grid_of(mu: f64, rminfac: f64) -> (f64, f64, i32) {
    let t0 = (rminfac * mu).ln();
    let t1 = FRAC_PI_2.ln();
    (t0, t1, (t1 - t0).ceil() as i32)
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let f = |i: usize| -> f64 { a[i].parse().unwrap() };
    let n = |i: usize| -> i32 { a[i].parse().unwrap() };
    let tw3 = (2.0 * PI).powi(3);
    let norm = 1.0 / (8.0 * PI.powi(3));
    let t = std::time::Instant::now();
    match a[0].as_str() {
        "PTS" => {
            let (mode, images) = (n(1), n(2));
            let (z, p) = if mode == 0 { (exp_k(-0.6 * 0.01), [0.008, 0.0, 0.0]) } else { (exp_k(-0.01), [0.0; 3]) };
            let mut lp = new_loop();
            assert_eq!(lp.set(z, p[0], p[1], p[2], images, mode), 1);
            println!("# z {:.17e} p {:.17e} {:.17e} {:.17e}", z, p[0], p[1], p[2]);
            let mut g = Gen(0x4C31_2026);
            let tp = constant("TWO_PI");
            for _ in 0..256 {
                let mut l = [0.0f64; 3];
                for x in l.iter_mut() {
                    *x = (g.next() - 0.5) * tp;
                }
                let o = lp.point(l);
                print!("{:.17e} {:.17e} {:.17e}", l[0], l[1], l[2]);
                for v in o {
                    print!(" {:.17e}", v);
                }
                println!();
            }
        }
        "PT" => {
            // PT <mode> <images> <z> <p0> <p1> <p2>: the point at each `l0 l1 l2` line of stdin.
            let (mode, images) = (n(1), n(2));
            let mut lp = new_loop();
            assert_eq!(lp.set(f(3), f(4), f(5), f(6), images, mode), 1);
            let mut t = String::new();
            std::io::Read::read_to_string(&mut std::io::stdin(), &mut t).unwrap();
            for line in t.lines() {
                let v: Vec<f64> = line.split_whitespace().filter_map(|x| x.parse().ok()).collect();
                if v.len() == 3 {
                    let o = lp.point([v[0], v[1], v[2]]);
                    let w: Vec<String> = o.iter().map(|x| format!("{:.17e}", x)).collect();
                    println!("{}", w.join(" "));
                }
            }
        }
        "A" => {
            let (mu, images, tol, rf, mind) = (f(1), n(2), f(3), f(4), n(5));
            let z = exp_k(-mu);
            let (t0, t1, ns) = grid_of(mu, rf);
            let mut lp = new_loop();
            assert_eq!(lp.set(z, 0.0, 0.0, 0.0, images, 1), 1);
            assert_eq!(lp.grid(t0, t1, ns, tol * (z - 1.0).abs() * tw3 / (192.0 * ns as f64), mind, maxd()), 1);
            let (tot, boxes, capped) = sum_boxes(&lp);
            let d = tot[0] * norm;
            println!("lane mode=1 images={} z={:.17e} p=0 0 0 t0={:.17e} t1={:.17e} nslab={}", images, z, t0, t1, ns);
            println!("A mu={} images={} tol={} rminfac={} mind={} value={:.14e} im={:.3e} boxes={} capped={} seconds={:.1}", mu, images, tol, rf, mind, -d / (z - 1.0), -(tot[1] * norm) / (z - 1.0), boxes, capped, t.elapsed().as_secs_f64());
        }
        "B" => {
            let (j, mu, images, tol, rf, mind) = (n(1) as usize, f(2), n(3), f(4), f(5), n(6));
            let z = exp_k(-0.6 * mu);
            let (t0, t1, ns) = grid_of(mu, rf);
            let mut c = Vec::new();
            let mut vj = 0.0;
            let (mut boxes, mut capped) = (0i64, 0i64);
            for sgn in [1.0f64, -1.0] {
                let mut p = [0.0f64; 3];
                p[j] = sgn * (0.8 * mu);
                let mut lp = new_loop();
                assert_eq!(lp.set(z, p[0], p[1], p[2], images, 0), 1);
                if sgn > 0.0 {
                    vj = lp.v_up(j);
                }
                assert_eq!(lp.grid(t0, t1, ns, tol * vj.abs() * tw3 / (192.0 * ns as f64), mind, maxd()), 1);
                let (tot, b, cp) = sum_boxes(&lp);
                boxes += b;
                capped += cp;
                c.push((tot[2 + 2 * j] * norm, tot[3 + 2 * j] * norm));
            }
            let (dre, dim) = (c[0].0 - c[1].0, c[0].1 - c[1].1);
            let k = 0.5 / vj;
            println!("lane mode=0 images={} z={:.17e} p_j=+-{:.17e} j={} t0={:.17e} t1={:.17e} nslab={} v_j={:.17e}", images, z, 0.8 * mu, j, t0, t1, ns, vj);
            println!("B j={} mu={} images={} tol={} rminfac={} mind={} value={:.14e} im={:.3e} boxes={} capped={} seconds={:.1}", j, mu, images, tol, rf, mind, (-dim) * k, dre * k, boxes, capped, t.elapsed().as_secs_f64());
        }
        "T" => {
            let (mode, m, tol, rf, mind) = (n(1), f(2), f(3), f(4), n(5));
            let (t0, t1, ns) = grid_of(m, rf);
            let mut lp = new_loop();
            assert_eq!(lp.set(1.0, m, 0.0, 0.0, 1, mode), 1);
            assert_eq!(lp.grid(t0, t1, ns, tol * tw3 / (192.0 * ns as f64), mind, maxd()), 1);
            let (tot, boxes, capped) = sum_boxes(&lp);
            println!("T mode={} m={} tol={} rminfac={} mind={} value={:.15e} boxes={} capped={} seconds={:.1}", mode, m, tol, rf, mind, tot[0] / tw3, boxes, capped, t.elapsed().as_secs_f64());
        }
        _ => panic!("usage: l1piece PTS|A|B|T .."),
    }
}

/// The depth cap: 24, or `L1PIECE_MAXD` for a diagnostic run.
fn maxd() -> i32 {
    std::env::var("L1PIECE_MAXD").ok().and_then(|s| s.parse().ok()).unwrap_or(24)
}

/// A `Loop1` with the photon's phase from the product of cosines (SPEC_L1_AMEND1, the default and the kernel's bits);
/// `L1PIECE_PHASE=sum` selects SPEC_L1's original step 4 (a control; not the kernel's bits), `product` stays accepted.
fn new_loop() -> Loop1 {
    let mut lp = Loop1::new();
    lp.phase_product = match std::env::var("L1PIECE_PHASE") {
        Err(_) => true,
        Ok(v) if v == "product" => true,
        Ok(v) if v == "sum" => false,
        Ok(v) => panic!("L1PIECE_PHASE must be `sum` or `product`, got `{v}`"),
    };
    lp
}

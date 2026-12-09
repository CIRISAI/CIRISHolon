//! SPEC_S1X amendment 7, section 6: lane C's pins, from the referee in kernel mode. Writes `engine/kernel/pinsc.json` (the path
//! is the first argument) and prints its sha256 line source (the digest is taken by the caller with `sha256sum`).
//! Every point is off the staked ones: `L` in `{6, 48, 96, 144}` and drawn, `kappa`, `T`, `p`, `omega` drawn.
use holon_kernel_ref::walkc::{self as wc, eval_c, hx, write_batches, Batch, Kernel, NI};
use holon_kernel_ref::walkx::scripts::Gen;
use holon_unify::ripples_c::{self as rc, Par, C};

fn rec(v: &[f64]) -> [f64; NI] {
    let mut r = [0.0; NI];
    r[..v.len()].copy_from_slice(v);
    r
}

fn main() {
    let path = std::env::args().nth(1).unwrap_or_else(|| "kernel/pinsc.json".into());
    let pow3 = rc::pow3_table();
    let k = Kernel;
    let ev = |f: u32, r: &[f64; NI]| eval_c(&k, f, r, &pow3).unwrap();
    let mut g = Gen::new();
    let mut out = String::from("{\"lane\":\"C\",\"pow3\":[");
    out.push_str(&pow3.iter().map(|v| hx(*v)).collect::<Vec<_>>().join(","));
    out.push_str("],\"scripts\":[");
    let mut scripts: Vec<(String, Vec<Batch>)> = Vec::new();

    // c-band
    let mut v = Vec::new();
    for p in 0..2 {
        for rule in 0..2 {
            for i in 0..216 {
                let m = rc::index_m(6, i);
                v.push(rec(&[6.0, m[0] as f64, m[1] as f64, m[2] as f64, p as f64, rule as f64]));
            }
            for c in 0..8i64 {
                let cm = [(c & 1) * 48, ((c >> 1) & 1) * 48, ((c >> 2) & 1) * 48];
                for a in 0..3 {
                    for s in [-1i64, 1] {
                        let mut m = cm;
                        m[a] = (m[a] + s).rem_euclid(96);
                        v.push(rec(&[96.0, m[0] as f64, m[1] as f64, m[2] as f64, p as f64, rule as f64]));
                    }
                }
            }
        }
    }
    for _ in 0..4096 {
        let l = 2 * (1 + (g.g() * 1024.0) as i64).min(1024);
        let m = [0, 1, 2].map(|_| ((g.g() * l as f64) as i64).min(l - 1));
        v.push(rec(&[l as f64, m[0] as f64, m[1] as f64, m[2] as f64, (g.g() < 0.5) as i32 as f64, (g.g() < 0.5) as i32 as f64]));
    }
    scripts.push(("c-band".into(), vec![Batch { f: 1, recs: v, sweep: None }]));

    // c-term
    let mut bt = Vec::new();
    for &l in &[48i64, 96] {
        for state in 0..7u32 {
            for vertex in 0..2 {
                for p in 0..2 {
                    for rule in 0..2 {
                        let d = [0, 1, 2].map(|_| ((g.g() * 8.0) as i64).min(7));
                        let (a, b, c) = match state {
                            0 => (g.g(), 0.0, 0.0),
                            1 => (0.2 + 0.6 * g.g(), 0.1 + 0.3 * g.g(), (1.0 + (g.g() * 20.0).floor()).min(20.0)),
                            3 => (0.05 + 0.45 * g.g(), 0.0, 0.0),
                            4 => (g.g() * 3.0, 0.0, 0.0),
                            5 => (g.g(), 0.0, 0.0),
                            _ => (0.0, 0.0, 0.0),
                        };
                        let base = rec(&[l as f64, 0.0, 0.0, 0.0, d[0] as f64, d[1] as f64, d[2] as f64, p as f64, state as f64, vertex as f64, rule as f64, a, b, c]);
                        bt.push(Batch { f: 2, recs: vec![base], sweep: Some(("m", 0, 0, 1024)) });
                        let mut sums = Vec::new();
                        for &bb in &[0i64, 1, 5, 10] {
                            for blk in 0..2 {
                                let mut r = base;
                                r[15] = (bb + 64 * blk) as f64;
                                sums.push(r);
                            }
                        }
                        let mut r = base;
                        r[15] = (10 + 32) as f64; // skip0, b = 10, block 0
                        sums.push(r);
                        bt.push(Batch { f: 3, recs: sums, sweep: None });
                    }
                }
            }
        }
    }
    // one whole P_O per state at L = 48 (108 blocks of 2^10), combined by pairsum below
    let mut whole: Vec<(u32, Vec<f64>)> = Vec::new();
    for state in 0..7u32 {
        let (a, b, c) = match state {
            0 => (0.3125, 0.0, 0.0),
            1 => (0.45, 0.2, 7.0),
            3 => (0.2, 0.0, 0.0),
            4 => (1.1, 0.0, 0.0),
            5 => (0.6, 0.0, 0.0),
            _ => (0.0, 0.0, 0.0),
        };
        let base = rec(&[48.0, 0.0, 0.0, 0.0, 1.0, 2.0, 3.0, 0.0, state as f64, 0.0, 0.0, a, b, c]);
        let recs: Vec<[f64; NI]> = (0..108).map(|blk| { let mut r = base; r[15] = (10 + 64 * blk) as f64; r }).collect();
        let sums: Vec<f64> = recs.iter().map(|r| ev(3, r)[0]).collect();
        bt.push(Batch { f: 3, recs, sweep: None });
        whole.push((state, sums));
    }
    scripts.push(("c-term".into(), bt));

    // c-scalar, c-fermi
    let mut sc = Vec::new();
    for _ in 0..256 {
        let l = 2 * (1 + (g.g() * 100.0) as i64);
        let d = [0, 1, 2].map(|_| ((g.g() * l as f64) as i64).min(l - 1));
        sc.push(rec(&[l as f64, d[0] as f64, d[1] as f64, d[2] as f64, if g.g() < 0.5 { 0.0 } else { g.g() * 0.01 }]));
    }
    let mut fe = Vec::new();
    for _ in 0..256 {
        fe.push(rec(&[(g.g() * 2.0 - 1.0) * std::f64::consts::PI, 0.05 + 0.45 * g.g()]));
    }
    scripts.push(("c-scalar".into(), vec![Batch { f: 4, recs: sc, sweep: None }, Batch { f: 15, recs: fe, sweep: None }]));

    // c-r6
    let mut br = Vec::new();
    let dirs = [[1i64, 0, 0], [1, 1, 0], [1, 1, 1]];
    for car in 0..4u32 {
        for win in 0..4u32 {
            for j in 1..=4u32 {
                let kappa = 0.1 + 1.1 * g.g();
                let d = dirs[((g.g() * 3.0) as usize).min(2)];
                let nrm = ((d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) as f64).sqrt();
                let dh = d.map(|x| x as f64 / nrm);
                let m2 = 3f64.powi(-8);
                let bi = 3i64.pow(j);
                let total = if car == 0 { bi * bi * bi } else { bi };
                let base = rec(&[j as f64, kappa, dh[0], dh[1], dh[2], (d[0] == 0) as i32 as f64, (d[1] == 0) as i32 as f64, (d[2] == 0) as i32 as f64, win as f64, car as f64, 0.0, 0.0, 0.0, m2]);
                br.push(Batch { f: 5, recs: vec![base], sweep: Some(("alias", 0, 0, total.min(1024))) });
                let mut sums = Vec::new();
                for &bb in &[5i64, 10] {
                    let mut r = base;
                    r[10] = 0.0;
                    r[11] = bb as f64;
                    sums.push(r);
                }
                br.push(Batch { f: 6, recs: sums, sweep: None });
                if total <= 1 << 12 {
                    let o: Vec<f64> = (0..5).map(|c| {
                        let mut v = Vec::new();
                        for idx in 0..total {
                            let m = [idx % bi, (idx / bi) % bi, idx / (bi * bi)];
                            let (w, x) = rc::alias(&k, j, kappa, d, dh, win, car, m, m2);
                            v.push(if c == 0 { w } else { x[c - 1] });
                        }
                        rc::tree(&v)
                    }).collect();
                    br.push(Batch { f: 7, recs: vec![rec(&o)], sweep: None });
                }
            }
        }
    }
    // carrier 1 at j = 3 whole: 27 terms in one block (a length of four set bits)
    let base = rec(&[3.0, 0.7, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.0, 5.0, 0.0, 0.0]);
    br.push(Batch { f: 6, recs: vec![base], sweep: None });
    scripts.push(("c-r6".into(), br));

    // c-ladder
    let mut bl = Vec::new();
    let mut l8 = Vec::new();
    for j in 0..=4u32 {
        for _ in 0..64 {
            let m = [0, 1, 2].map(|_| ((g.g() * 81.0) as i64).min(80));
            l8.push(rec(&[81.0, m[0] as f64, m[1] as f64, m[2] as f64, j as f64, 0.5 + g.g()]));
        }
    }
    bl.push(Batch { f: 8, recs: l8, sweep: None });
    let mut l9 = Vec::new();
    let mut l10 = Vec::new();
    for j in 1..=4u32 {
        let o = ((g.g() * 81.0) as i64).min(80);
        l9.push(rec(&[81.0, j as f64, o as f64, o as f64, (j % 3) as f64]));
        l9.push(rec(&[81.0, j as f64, o as f64, (o + 1) as f64, (j % 3) as f64]));
        for i in j..=4 {
            l10.push(rec(&[i as f64, j as f64, o as f64, o as f64, o as f64, o as f64]));
            l10.push(rec(&[i as f64, j as f64, o as f64, (o + 1) as f64, (o + 1) as f64, (o + 1) as f64]));
        }
    }
    bl.push(Batch { f: 9, recs: l9, sweep: None });
    bl.push(Batch { f: 10, recs: l10, sweep: None });
    scripts.push(("c-ladder".into(), bl));

    // c-mellin
    let mut bm = Vec::new();
    let mut p11 = Vec::new();
    for _ in 0..8 {
        let t = -10.0 + 20.0 * g.g();
        for &bb in &[5i64, 10] {
            for blk in 0..2 {
                p11.push(rec(&[t, 100.0, 200.0, blk as f64, bb as f64]));
            }
        }
    }
    bm.push(Batch { f: 11, recs: p11, sweep: None });
    let xth = (6.0 * std::f64::consts::PI * std::f64::consts::PI).cbrt();
    let mut p12 = Vec::new();
    for win in 0..5 {
        for n in 0..3 {
            for &s in &[0.0, 0.37] {
                let omega = 1.0 + 9.0 * g.g();
                for &i in &[0i64, 1, 777, 1999, 2000] {
                    p12.push(rec(&[win as f64, omega, n as f64, s, -1000.0, 100.0, i as f64, 2001.0, 0.5 * g.g(), xth]));
                }
            }
        }
    }
    bm.push(Batch { f: 12, recs: p12, sweep: None });
    let mut p13 = Vec::new();
    for win in 0..6 {
        for &s in &[0.0, 0.37] {
            for _ in 0..8 {
                let nv = rc::direction(&k, 100, 200, ((g.g() * 20000.0) as i64).min(19999));
                let ilo = -40 + ((g.g() * 40.0) as i64);
                let ihi = ilo + ((g.g() * 40.0) as i64);
                p13.push(rec(&[win as f64, nv[0], nv[1], nv[2], (g.g() * 2.0 - 1.0) * 1.1, s, ilo as f64, ihi as f64, wc::LN3, xth]));
            }
        }
    }
    // ruling 3 (XC-P11): W-SHARP ladders over tiers -40 .. 40 along the octant rule's first 64 directions at four period points,
    // where one pass of the float reduction leaves |r| >= 64 on most records (G-WIN's route, the staked grid's own form)
    for d in 0..64 {
        let nv = rc::direction(&k, 100, 200, d);
        for kq in [0i64, 21, 42, 63] {
            let t = (kq as f64 / 64.0) * wc::LN3;
            p13.push(rec(&[0.0, nv[0], nv[1], nv[2], t, 0.0, -40.0, 40.0, wc::LN3, xth]));
        }
    }
    bm.push(Batch { f: 13, recs: p13, sweep: None });
    scripts.push(("c-mellin".into(), bm));

    // c-ln
    let mut p14 = Vec::new();
    for _ in 0..4096 {
        p14.push(rec(&[g.g().max(1e-300)]));
    }
    for _ in 0..4096 {
        p14.push(rec(&[1.0 + g.g() * (1e6 - 1.0)]));
    }
    let r2 = std::f64::consts::FRAC_1_SQRT_2;
    for e in [f64::MIN_POSITIVE, 1.0 - f64::EPSILON / 2.0, 1.0, 1.0 + f64::EPSILON, 2.0, 0.5, r2, f64::from_bits(r2.to_bits() - 1), f64::from_bits(r2.to_bits() + 1)] {
        p14.push(rec(&[e]));
    }
    scripts.push(("c-ln".into(), vec![Batch { f: 14, recs: p14, sweep: None }]));

    // refuse
    let mut rf = Vec::new();
    rf.push((1u32, rec(&[7.0, 0.0, 0.0, 0.0, 0.0, 0.0]))); // L odd
    rf.push((1, rec(&[2050.0, 0.0, 0.0, 0.0, 0.0, 0.0]))); // L above 2048
    rf.push((1, rec(&[48.0, 0.5, 0.0, 0.0, 0.0, 0.0]))); // non-integral
    rf.push((3, { let mut r = rec(&[48.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.3]); r[15] = 21.0; r })); // b > 20
    rf.push((5, rec(&[7.0, 0.5, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0]))); // j > 6
    rf.push((5, rec(&[2.0, 64.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0]))); // a sine argument at 64
    rf.push((13, rec(&[1.0, 1.0, 0.0, 0.0, 0.0, 0.0, -41.0, 0.0, wc::LN3, xth]))); // |i| > 40
    for x in [0.0, -1.0, f64::MIN_POSITIVE / 2.0, f64::NAN, f64::INFINITY] {
        rf.push((14, rec(&[x])));
    }
    let rb: Vec<Batch> = rf.into_iter().map(|(f, r)| Batch { f, recs: vec![r], sweep: None }).collect();
    scripts.push(("refuse".into(), rb));

    let mut first = true;
    for (name, b) in &scripts {
        if !first {
            out.push(',');
        }
        first = false;
        write_batches(&mut out, name, b, &ev);
    }
    out.push_str("],");

    // the exports beside the batch
    let mut ex: Vec<String> = Vec::new();
    // pairsum over drawn PAIR and over the whole P_O block sums
    for &n in &[1usize, 2, 3, 27, 108, 1000, 65536] {
        let v: Vec<f64> = (0..n).map(|_| g.g() * 2.0 - 1.0).collect();
        ex.push(format!("{{\"op\":\"pairsum\",\"pair\":[{}],\"n\":{n},\"out\":[{}]}}", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","), hx(rc::cascade(&v))));
    }
    for (state, sums) in &whole {
        ex.push(format!("{{\"op\":\"pairsum\",\"tag\":\"whole P_O state {state} L=48\",\"pair\":[{}],\"n\":{},\"out\":[{}]}}", sums.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","), sums.len(), hx(rc::cascade(sums))));
    }
    // slab
    for &(l, r, win) in &[(48i64, 3i64, 0u32), (48, 4, 0), (48, 7, 0), (48, 3, 1), (48, 4, 1), (48, 7, 1), (81, 27, 0), (81, 27, 1)] {
        let pz: Vec<f64> = (0..l).map(|_| 0.1 + g.g()).collect();
        let v = rc::slab(&k, l, r, win, &pz);
        ex.push(format!("{{\"op\":\"slab\",\"L\":{l},\"R\":{r},\"win\":{win},\"pair\":[{}],\"out\":[{}]}}", pz.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","), hx(v)));
    }
    // chain
    let mut chains: Vec<(i64, i64, usize, u32, i32, i64, i64, i64, Par)> = Vec::new();
    for &r in &[3i64, 8] {
        for axis in 0..3 {
            for &state in &[0u32, 2, 3] {
                for &rule in &[0i32, 1] {
                    for &drop in &[-1i64, 2] {
                        for &(mb, mc) in &[(0i64, 0i64), (5, 17)] {
                            let par = Par { p: g.g(), t: 0.05 + 0.45 * g.g(), ..Default::default() };
                            chains.push((48, r, axis, state, rule, drop, mb, mc, par));
                        }
                    }
                }
            }
        }
    }
    for &(mb, mc) in &[(0i64, 0i64), (37, 101), (72, 3)] {
        chains.push((144, 64, 0, 2, 0, -1, mb, mc, Par::default()));
    }
    for (l, r, axis, state, rule, drop, mb, mc, par) in chains {
        let (e, c, sw, rot) = rc::chain(&k, l, r, axis, false, state, rule, &par, mb, mc, drop);
        let pv = match state { 0 => par.p, 3 => par.t, _ => 0.0 };
        ex.push(format!(
            "{{\"op\":\"chain\",\"L\":{l},\"R\":{r},\"axis\":{axis},\"p\":0,\"state\":{state},\"cone\":{rule},\"mb\":{mb},\"mc\":{mc},\"drop\":{drop},\"par\":[{},{},{},{},{},{},{},{}],\"out\":[{},{},{},{}]}}",
            hx(pv), hx(0.0), hx(0.0), hx(0.0), hx(0.0), hx(0.0), hx(0.0), hx(0.0), hx(e), hx(c), hx(sw as f64), hx(rot as f64)
        ));
    }
    // fft on a drawn 27^3 cube, forward and inverse; line at N = 729 on 64 drawn lines
    let cube: Vec<C> = (0..27 * 27 * 27).map(|_| (g.g() * 2.0 - 1.0, g.g() * 2.0 - 1.0)).collect();
    let mut fwd = cube.clone();
    rc::fft3_cube(&k, &mut fwd, 27, false);
    let mut inv = fwd.clone();
    rc::fft3_cube(&k, &mut inv, 27, true);
    let flat = |v: &[C]| v.iter().flat_map(|z| [z.0, z.1]).collect::<Vec<f64>>();
    ex.push(format!("{{\"op\":\"fft\",\"n\":3,\"seed_digest\":\"{:016x}\",\"in\":[{}],\"fwd\":\"{:016x}\",\"inv\":\"{:016x}\"}}", wc::fnv(flat(&cube)), flat(&cube).iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","), wc::fnv(flat(&fwd)), wc::fnv(flat(&inv))));
    for _ in 0..64 {
        let line: Vec<C> = (0..729).map(|_| (g.g() * 2.0 - 1.0, g.g() * 2.0 - 1.0)).collect();
        let mut a = line.clone();
        rc::fft3_line(&k, &mut a, false);
        let mut b = line.clone();
        rc::fft3_line(&k, &mut b, true);
        ex.push(format!("{{\"op\":\"line\",\"N\":729,\"in\":[{}],\"fwd\":\"{:016x}\",\"inv\":\"{:016x}\"}}", flat(&line).iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","), wc::fnv(flat(&a)), wc::fnv(flat(&b))));
    }
    out.push_str("\"exports\":[");
    out.push_str(&ex.join(","));
    out.push_str("]}");
    std::fs::write(&path, out).expect("write pins");
    println!("pinc: wrote {path}");
}

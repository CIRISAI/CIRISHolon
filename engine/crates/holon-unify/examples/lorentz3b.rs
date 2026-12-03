//! LORENTZ-3B instrument (`conformance/unify/LORENTZ3B_STAKE.md`): one photon field per beat.
//! `lorentz3b <A|B|SIG|PER|GEOM> <frame|beat|rev|control|triple> <mu> <tol> [j] [unfolded|zone1|nocontact|swap]`
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn lcg(s: &mut u64) -> f64 {
    *s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    ((*s >> 11) as f64) / (1u64 << 53) as f64
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let base = match a[1].as_str() {
        "frame" => frame_list(),
        "beat" => beat_list(),
        "rev" => beat_rev_list(),
        "control" => control_list(),
        "triple" => triple_list(),
        _ => panic!("list"),
    };
    let nf = frame_blocks(&base).len();
    let whole = whole_list(&base);
    let mu: f64 = a[2].parse().unwrap();
    let tol: f64 = a[3].parse().unwrap();
    let mut j = 0usize;
    let mut arm = ArmB::default();
    for x in &a[4..] {
        match x.as_str() {
            "unfolded" => arm.unfolded = true,
            "zone1" => arm.single_zone = true,
            "nocontact" => arm.no_contact = true,
            "swap" => arm.swap_closing = true,
            v => j = v.parse().expect("j"),
        }
    }
    let t0 = std::time::Instant::now();
    println!("LORENTZ3B piece={} list={} nf={} mu={} tol={} j={} arm={:?}", a[0], a[1], nf, mu, tol, j, arm);
    match a[0].as_str() {
        "A" => {
            let r = big_a_b(&whole, nf, mu, tol, arm);
            println!("value={:.13e} im={:.3e} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "B" => {
            let r = big_b_b(&whole, nf, j, mu, tol, arm);
            println!("value={:.13e} im={:.3e} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "SIG" => {
            let z = (-(nf as f64) * mu).exp();
            let d = sig_diff_b(&whole, z, mu, tol, arm);
            println!("diff={:.13e} im={:.3e} boxes={} capped={}", d.re, d.im, d.boxes, d.capped);
            let s1 = sigma_b(&whole, 1.0, [0.0; 3], mu, tol, arm);
            println!("sigma1_tr={:.13e},{:.3e} boxes={} capped={}", s1.comps[0].re, s1.comps[0].im, s1.boxes, s1.capped);
        }
        "PER" => {
            // pointwise periodicity of the integrand in l: shifts of 2 pi and 4 pi along each axis, 20 random (l, p), off the staked points
            let mut s = 0x3b3b_2026u64;
            let (mut w2, mut w4) = (0.0f64, 0.0f64);
            let mut big2 = 0;
            for _ in 0..20 {
                let l = [(lcg(&mut s) - 0.5) * 4.0 * PI, (lcg(&mut s) - 0.5) * 4.0 * PI, (lcg(&mut s) - 0.5) * 4.0 * PI];
                let p = [(lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6];
                let z = 0.61 + 0.3 * lcg(&mut s);
                let m0 = sigma_point_b(&whole, z, p, l, arm);
                let mut d2m = 0.0f64;
                for ax in 0..3 {
                    for (sh, tgt) in [(2.0 * PI, 0), (4.0 * PI, 1)] {
                        let mut l2 = l;
                        l2[ax] += sh;
                        let m1 = sigma_point_b(&whole, z, p, l2, arm);
                        let mut d = 0.0f64;
                        for r in 0..2 {
                            for c in 0..2 {
                                let x = m1.m[r][c] - m0.m[r][c];
                                d = d.max((x.re * x.re + x.im * x.im).sqrt());
                            }
                        }
                        if tgt == 0 {
                            w2 = w2.max(d);
                            d2m = d2m.max(d);
                        } else {
                            w4 = w4.max(d);
                        }
                    }
                }
                if d2m > 1e-3 {
                    big2 += 1;
                }
            }
            println!("worst_2pi={:.3e} worst_4pi={:.3e} points_with_2pi_diff_above_1e-3={} of 20", w2, w4, big2);
        }
        "GEOM" => {
            let mut p = [0.0; 3];
            if a.len() > 4 && a[4].parse::<usize>().is_ok() {
                p[j] = 0.8 * mu;
            }
            let (lo, hi, cs, rs) = armb_geometry(&whole, p, mu, arm.single_zone);
            println!("box=[{:.4},{:.4}] centres={} rs={:.5e} nodes={}", lo[0], hi[0], cs.len(), rs, node_list(&whole).len());
        }
        _ => panic!("piece"),
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
}

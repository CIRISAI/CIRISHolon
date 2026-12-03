//! LORENTZ-1P instrument (`conformance/unify/LORENTZ1P_STAKE.md`): the arm-F integrand averaged over its eight `2 pi` images.
//! `lorentz1p <A|B|SIG|PER> <frame|beat|rev|triple> <mu> <tol> [j] [one|seven|halfshift]`
use holon_unify::lorentz::Opts;
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn lcg(s: &mut u64) -> f64 {
    *s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    ((*s >> 11) as f64) / (1u64 << 53) as f64
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let list = match a[1].as_str() {
        "frame" => frame_list(),
        "beat" => beat_list(),
        "rev" => beat_rev_list(),
        "triple" => triple_list(),
        _ => panic!("list"),
    };
    let mu: f64 = a[2].parse().unwrap();
    let tol: f64 = a[3].parse().unwrap();
    let mut j = 0usize;
    let mut shifts = image_shifts(2.0 * PI);
    let mut arm = "eight";
    for x in &a[4..] {
        match x.as_str() {
            "one" => {
                shifts = vec![[0.0; 3]];
                arm = "one";
            }
            "seven" => {
                shifts.pop();
                arm = "seven";
            }
            "halfshift" => {
                shifts = image_shifts(PI);
                arm = "halfshift";
            }
            v => j = v.parse().expect("j"),
        }
    }
    let o = Opts::default();
    let t0 = std::time::Instant::now();
    println!("LORENTZ1P piece={} list={} mu={} tol={} j={} images={} ({})", a[0], a[1], mu, tol, j, shifts.len(), arm);
    match a[0].as_str() {
        "A" => {
            let r = big_a_img(&list, mu, 1.0, &o, tol, &shifts);
            println!("value={:.13e} im={:.3e} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "B" => {
            let r = big_b_img(&list, j, mu, 1.0, &o, tol, &shifts);
            println!("value={:.13e} im={:.3e} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "SIG" => {
            let r = sig_diff_img(&list, mu, 1.0, &o, tol, &shifts);
            println!("diff={:.13e} im={:.3e} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "PER" => {
            let mut s = 0x1b1b_2026u64;
            let (mut wg, mut wf) = (0.0f64, 0.0f64);
            let mut wp = 0.0f64;
            let mut wax = [0.0f64; 3];
            let mut nf = 0;
            for _ in 0..20 {
                let l = [(lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI];
                let p = [(lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6];
                let z = 0.61 + 0.3 * lcg(&mut s);
                let dmax = |x: holon_unify::lorentz::M2, y: holon_unify::lorentz::M2| {
                    let mut d = 0.0f64;
                    for r in 0..2 {
                        for c in 0..2 {
                            let e = x.m[r][c] - y.m[r][c];
                            d = d.max((e.re * e.re + e.im * e.im).sqrt());
                        }
                    }
                    d
                };
                let g0 = sigma_point_img(&list, z, p, 1.0, l, &shifts);
                let f0 = sigma_point_img(&list, z, p, 1.0, l, &[[0.0; 3]]);
                let mut p2 = p;
                p2[nf % 3] += 2.0 * PI;
                wp = wp.max(dmax(sigma_point_img(&list, z, p2, 1.0, l, &shifts), g0));
                let mut dfm = 0.0f64;
                for ax in 0..3 {
                    let mut l2 = l;
                    l2[ax] += 2.0 * PI;
                    wg = wg.max(dmax(sigma_point_img(&list, z, p, 1.0, l2, &shifts), g0));
                    let df = dmax(sigma_point_img(&list, z, p, 1.0, l2, &[[0.0; 3]]), f0);
                    wax[ax] = wax[ax].max(df);
                    dfm = dfm.max(df);
                }
                wf = wf.max(dfm);
                if dfm > 1e-3 {
                    nf += 1;
                }
            }
            println!("worst |g(l+2pi e)-g(l)|={:.3e}  worst |f(l+2pi e)-f(l)|={:.3e}  points with f difference above 1e-3: {} of 20", wg, wf, nf);
            println!("worst f difference per axis: {:.3e} {:.3e} {:.3e}; worst |g(p+2pi e)-g(p)|={:.3e}", wax[0], wax[1], wax[2], wp);
        }
        "IDENT" => {
            // PG6 and plant PP2, off the staked points
            let (z, p) = (0.5, [0.21, -0.13, 0.34]);
            let d = sigma_direct_period(&list, z, p, 1.0, tol, 0.3);
            let g = sigma_img_point(&list, z, p, 1.0, tol, 0.3, false);
            let q = sigma_img_point(&list, z, p, 1.0, tol, 0.3, true);
            let mut wd = 0.0f64;
            let mut wq = 0.0f64;
            for i in 0..4 {
                let e = d.comps[i] - g.comps[i];
                wd = wd.max((e.re * e.re + e.im * e.im).sqrt());
                let e = d.comps[i] - q.comps[i];
                wq = wq.max((e.re * e.re + e.im * e.im).sqrt());
                println!("comp {} direct=({:.9e},{:.3e}) image=({:.9e},{:.3e}) plant=({:.9e},{:.3e})", i, d.comps[i].re, d.comps[i].im, g.comps[i].re, g.comps[i].im, q.comps[i].re, q.comps[i].im);
            }
            println!("worst |direct - image|={:.3e}  worst |direct - image without contact|={:.3e}  boxes direct={} capped={} image={} capped={}", wd, wq, d.boxes, d.capped, g.boxes, g.capped);
        }
        "GAUGE" => {
            let mut s = 0x7a7a_2026u64;
            let mut w = 0.0f64;
            let mut wbad = f64::MAX;
            for _ in 0..20 {
                let l = [(lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI];
                let p = [(lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6, (lcg(&mut s) - 0.5) * 0.6];
                for sh in &shifts {
                    let ls = [l[0] + sh[0], l[1] + sh[1], l[2] + sh[2]];
                    w = w.max(holon_unify::lorentz::gauge_identity_residual(2, 0.9, p, 1.0, ls));
                    wbad = wbad.min(holon_unify::lorentz::gauge_identity_residual(0, 0.9, p, 1.0, ls));
                }
            }
            println!("worst gauge residual over 20 points and {} images (variant 2)={:.3e}; smallest for the wrong variant 0={:.3e}", shifts.len(), w, wbad);
        }
        _ => panic!("piece"),
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
}

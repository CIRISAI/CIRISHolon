//! SPEC_S1X amendment 5, XK3 (and XK2, printed): at every `sxr_kread` of stage `k`'s kread script, platform-mode `kread` applied to
//! the kernel-mode state before the call; every real and imaginary part of every `RHO` entry, and the fidelity, of the two results
//! within `X3(n, h) |RHO|_F` (section 5). The kernel-mode state is the kernel's by XK1. Built with `S1X_PLANT=XK-P5` it reads plant
//! XK-P5 (C1 moved `1e-8` in kernel mode): its landing is printed in the same units.
//! XK2: platform-mode `kread` is `one_read::apply(&one_read::kraus(&A, e)?, &RHO)` by construction; printed, deciding nothing.
//! usage: gatek_tol        exit 0 green, 1 red
#[path = "common/kscript.rs"]
mod kscript;
use holon_kernel_ref::walkr::record::{ApiR, Call, MAX_SUBS};
use holon_kernel_ref::walkr::{Mode, C};
use holon_kernel_ref::walkx::trig;
use holon_closure::one_read;

const U: f64 = 1.0 / 9007199254740992.0;

/// section 5: `(E_K, E_R, I, X3)` in absolute units at `n`, `h`, axis
pub fn bars(n: usize, h: f64, ax: [f64; 3]) -> (f64, f64, f64, f64) {
    let g = 2f64.sqrt() * (n as f64 + 2.0) * U;
    let sg = ax[2].abs() + (ax[0] * ax[0] + ax[1] * ax[1]).sqrt();
    let s2 = sg * sg;
    let c0 = 1.0 - (-h).exp().sqrt();
    let s1sq = 1.0 - (-h).exp();
    let s1 = s1sq.sqrt();
    let ek = 2.0 * g * (1.0 + c0 * s2).powi(2) + 2.0 * g * s1sq * s2 + 2.0 * c0 * s2 * (g + 12.0 * U) * (1.0 + c0 * s2) + 20.0 * U;
    let er = ek + 36.0 * U;
    let i = 2.0 * (1.0 + c0 * s2) * (24.0 * c0 + 2.0) * s2 * U + (24.0 * s1sq * s2 + sg + 2.0 * s1 * sg) * U;
    (ek, er, i, 2.0 * ek + i)
}

fn frob(r: &[C]) -> f64 {
    r.iter().map(|c| c.norm2()).sum::<f64>().sqrt()
}

fn main() {
    println!("gatek_tol: plant {:?}", trig::PLANT);
    for (n, h, s) in [(12, 5.0, 1.4), (36, 5.0, 1.4), (64, 3.0, 1.4), (64, 5.0, 1.4)] {
        let (ek, er, i, x3) = bars(n, h / 512.0, [0.0, s - 1.0, 1.0]);
        println!("section 5 at n {} h {}/512 sigma {}: E_K {:.1} u, E_R {:.1} u, I {:.1} u, X3 {:.1} u = {:.3e}", n, h, s, ek / U, er / U, i / U, x3 / U, x3);
    }
    let script = kscript::kread_script();
    let mut api = ApiR::new(Mode::Kernel);
    let mut ratios: Vec<f64> = Vec::new();
    let mut fratios: Vec<f64> = Vec::new();
    let (mut calls, mut over) = (0usize, 0usize);
    let mut worst = (0.0f64, String::new());
    let mut proj = 0.0f64;
    for call in &script {
        match call {
            Call::Subs(list, n) => {
                for (i, x) in list.iter().enumerate().take(MAX_SUBS) {
                    api.subs_mem[i] = *x;
                }
                api.sxr_subs(*n);
            }
            Call::Block(l, k, p, ax) => {
                api.sxr_block(*l, *k, *p, *ax);
            }
            Call::Vec(v) => {
                if v.len() == api.n {
                    api.vec = v.clone();
                }
            }
            Call::Pure => {
                api.sxr_pure();
            }
            Call::RhoSet(r) => {
                api.sxr_rho_set(r);
            }
            Call::Walk => {
                api.sxr_walk();
            }
            Call::Fid => {
                api.sxr_fid();
            }
            Call::Kread(s2, c0, s1, h) => {
                if *h == 0.0 {
                    // the h = 0 row leaves RHO unchanged (XK1 reads it); under a plant it is passed over
                    if trig::PLANT.is_none() {
                        api.sxr_kread(*s2, *c0, *s1, *h);
                    }
                    continue;
                }
                let b = api.block.as_ref().unwrap();
                let mut pb = b.clone();
                pb.mode = Mode::Platform;
                let before = api.rho.clone();
                let fr = frob(&before);
                let mut rp = before.clone();
                pb.kread(&mut rp, *s2, *h).expect("kraus refused in platform mode");
                let (_, _, _, x3) = bars(api.n, *h, b.n_axis);
                if trig::PLANT.is_some() {
                    // under a plant kraus may refuse the kernel-mode A (its own check); the landing is read past that check:
                    // kraus's arithmetic without its refusals, and the projector residual it refused on printed
                    let kb = b.clone();
                    let a = kb.kread_a(*s2);
                    let a2 = a.mul(&a);
                    let res = a2.mul(&a2).max_diff(&a2);
                    proj = proj.max(res);
                    let e = 2.0 * holon_kernel_ref::walkr::exp(Mode::Kernel, -*h) - 1.0;
                    let k0 = one_read::CMat::identity(a.n).add(&a2.scale([-(1.0 - ((1.0 + e) / 2.0).sqrt()), 0.0]));
                    let k1 = a.scale([((1.0 - e) / 2.0).sqrt(), 0.0]);
                    let r = one_read::CMat { n: a.n, a: before.iter().map(|c| [c.re, c.im]).collect() };
                    let o = one_read::apply(&[k0, k1], &r);
                    api.rho = o.a.iter().map(|x| C::new(x[0], x[1])).collect();
                } else {
                    api.sxr_kread(*s2, *c0, *s1, *h);
                }
                let bar = x3 * fr;
                let mut m = 0.0f64;
                for (a, p) in api.rho.iter().zip(&rp) {
                    m = m.max((a.re - p.re).abs()).max((a.im - p.im).abs());
                }
                // the fidelity on the block's vector
                let fid = |r: &[C]| -> f64 {
                    let n = api.n;
                    let v = &api.vec;
                    let mut acc = C::ZERO;
                    for i in 0..n {
                        for j in 0..n {
                            acc += v[i].conj() * r[i * n + j] * v[j];
                        }
                    }
                    acc.re
                };
                let fd = (fid(&api.rho) - fid(&rp)).abs();
                calls += 1;
                let r = m / bar;
                ratios.push(r);
                fratios.push(fd / bar);
                if r > 1.0 || fd > bar {
                    over += 1;
                }
                if r > worst.0 {
                    worst = (r, format!("n {} h {:.6} sigma2 {} |d| {:.3e} bar {:.3e}", api.n, h, s2, m, bar));
                }
            }
            _ => {}
        }
    }
    let q = |v: &mut Vec<f64>, p: f64| -> f64 {
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        v[((v.len() as f64 - 1.0) * p).round() as usize]
    };
    let (med, p999, max) = (q(&mut ratios, 0.5), q(&mut ratios, 0.999), q(&mut ratios, 1.0));
    let fmax = q(&mut fratios, 1.0);
    println!("XK3: {} applications; ratio to X3 |RHO|_F: median {:.3e}, 99.9th {:.3e}, largest {:.3e} ({}); fidelity largest {:.3e}; {} over", calls, med, p999, max, worst.1, fmax, over);
    println!("XK2 (printed, deciding nothing): platform-mode kread is one_read::apply(&one_read::kraus(&A, e)?, &RHO), by construction");
    if trig::PLANT.is_some() {
        println!("under plant {:?}: kraus's projector residual |A2 A2 - A2| largest {:.3e} (its refusal bar {:.0e}); XK3 read past that refusal: largest ratio {:.3e}, median {:.3e}", trig::PLANT, proj, holon_closure::one_read::GENERATOR_TOL, max, med);
        println!("XK3 under plant {:?}: {}", trig::PLANT, if over > 0 { "RED (caught)" } else { "GREEN (missed)" });
    } else {
        println!("{}", if over > 0 { "XK3 RED" } else { "XK3 GREEN" });
    }
    std::process::exit(if over > 0 { 1 } else { 0 });
}

//! SPEC_S1X amendment 2 (lane R) XR2 (b): the referee in kernel mode against platform mode, on section 6's block and read scripts.
//! The bar (review M3: expected, with room, not proved) is absolute: `1.4e-14 T` on every real and imaginary part of every entry of
//! `RHO` (and `OUT`) and on a fidelity, after `T` periods (`T = 1` for `sxr_deriv` and a single read). The ratio to the bar is printed
//! as median, 99.9th percentile and largest. `BQ`'s largest difference is printed beside (no bar is staked on it).
//! usage: gater_tol    exit 1 on red
use holon_kernel_ref::walkr::record::{block_script, read_script, ApiR, Call, MAX_SUBS};
use holon_kernel_ref::walkr::{Mode, C};

fn step(api: &mut ApiR, c: &Call) {
    match c {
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
        Call::Read(ch, s, h) => {
            api.sxr_read(*ch, *s, *h);
        }
        Call::Deriv(ch, s) => {
            api.sxr_deriv(*ch, *s);
        }
        Call::Branch(i, s, h) => {
            api.sxr_branch(*i, *s, *h);
        }
        _ => {}
    }
}
fn maxdiff(a: &[C], b: &[C]) -> f64 {
    a.iter().zip(b).map(|(x, y)| (x.re - y.re).abs().max((x.im - y.im).abs())).fold(0.0, f64::max)
}
fn pct(mut v: Vec<f64>, q: f64) -> f64 {
    if v.is_empty() {
        return 0.0;
    }
    v.sort_by(|a, b| a.total_cmp(b));
    v[((v.len() as f64 - 1.0) * q).round() as usize]
}

fn main() {
    let mut red = Vec::new();
    for (name, calls) in [("block", block_script()), ("read", read_script())] {
        let (mut kp, mut pp) = (ApiR::new(Mode::Kernel), ApiR::new(Mode::Platform));
        let mut t = 0usize;
        let mut ratios = Vec::new();
        let (mut over, mut bq_max) = (0usize, 0.0f64);
        let mut first = None;
        for (ci, c) in calls.iter().enumerate() {
            match c {
                Call::Pure | Call::RhoSet(_) => t = 0,
                Call::Walk => t += 1,
                _ => {}
            }
            step(&mut kp, c);
            step(&mut pp, c);
            let bar = 1.4e-14 * (t.max(1) as f64);
            let mut check = |d: f64, what: &str| {
                let r = d / bar;
                ratios.push(r);
                if !(r <= 1.0) {
                    over += 1;
                    if first.is_none() {
                        first = Some(format!("call {} {}: {:.3e} against {:.3e}", ci, what, d, bar));
                    }
                }
            };
            match c {
                Call::PinRho => check(maxdiff(&kp.rho, &pp.rho), "RHO"),
                Call::PinOut => check(maxdiff(&kp.out, &pp.out), "OUT"),
                Call::Fid => {
                    let (a, b) = (kp.sxr_fid(), pp.sxr_fid());
                    check((a - b).abs(), "fid");
                }
                Call::FidOut => {
                    let (a, b) = (kp.sxr_fid_out(), pp.sxr_fid_out());
                    check((a - b).abs(), "fid_out");
                }
                Call::PinVec => check(maxdiff(&kp.vec, &pp.vec), "VEC (one branch)"),
                Call::PinBq => {
                    if let (Some(a), Some(b)) = (&kp.block, &pp.block) {
                        for (x, y) in a.bq.iter().zip(&b.bq) {
                            for s in 0..2 {
                                for u in 0..2 {
                                    bq_max = bq_max.max((x[s][u].re - y[s][u].re).abs().max((x[s][u].im - y[s][u].im).abs()));
                                }
                            }
                        }
                    }
                }
                _ => {}
            }
        }
        let mx = ratios.iter().cloned().fold(0.0, f64::max);
        println!(
            "XR2(b) {}: {} reads, ratio to bar median {:.3e} 99.9% {:.3e} largest {:.3e}; over the bar {}; BQ largest difference {:.3e} (printed){}",
            name,
            ratios.len(),
            pct(ratios.clone(), 0.5),
            pct(ratios.clone(), 0.999),
            mx,
            over,
            bq_max,
            first.map(|x| format!(" (first: {})", x)).unwrap_or_default()
        );
        if over > 0 {
            red.push(name);
        }
    }
    println!("XR2(b) {}{}", if red.is_empty() { "GREEN" } else { "RED: " }, red.join("; "));
    std::process::exit(if red.is_empty() { 0 } else { 1 });
}

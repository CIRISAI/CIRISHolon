//! JOIN-RATE-2, amendment 4: the part of the fermion-exchange integral above the light cone, in the distance from the cone.
//!
//! Above the cone the exchanged particle is real, and its propagator has a spike: at `k0^2 - K^2 = G/8` for `K` well above `sqrt G`, with a
//! half-width in `k0` of about `G^2 / (256 pi K^2)` up to `K = 2` and wider than that for harder `K`, and a second one close to the cone for
//! softer `K`. At `p = 1`, `K = 1.5` the half-width is `6e-14` at `G = 1e-5` and `6e-16` at `1e-6`, near the spacing of the numbers `k0` is
//! written in. So this part is taken in `u = k0 - K`, in which nothing cancels at the cone, and each spike is taken at its own place and
//! width. For `K` far below `p` the rounding of the frozen form stays, about `1e-16 (p / K)^2`. By `F(-s, -k0) = -F(s, k0)` the part at
//! `s = -1` is the one at `s = +1`.
use crate::join_rate2::{adapt, gk15, li2, lpe, n_b, n_f, FeFault, DEPTH, INNER_EREL, PANELS, ZEROED};
use std::f64::consts::PI;
use std::sync::atomic::Ordering::Relaxed;

/// `(I0, I1)` at `y0 = K + u`, `y = K` (GGS Eqs. 33a, 33b) from `K` and `u`, with `ln|1 - e^a|` as `ln|expm1(a)|`, which holds its figures at
/// small `a`.
fn i01(k: f64, u: f64) -> (f64, f64) {
    let lme = |a: f64| a.exp_m1().abs().ln();
    let (x, y) = (k + 0.5 * u, 0.5 * u);
    let a0 = -k + (lpe(x) - lpe(y)) + (lme(x) - lme(y));
    let a1 = x * (lpe(x) - lme(-y)) - y * (lpe(y) - lme(-x)) + (li2(-x.exp()) - li2(-y.exp())) + (li2((-x).exp()) - li2((-y).exp()));
    (a0, a1)
}
/// The integrand of `fe_full` at `s = +1`, `k0 = K + u`, `u > 0`: `fe_point_flt` with `k0^2 - K^2 = u (2K + u)` carried through every
/// difference. Beside it `x^2 - a^2` and `2 x.a` of the propagator (`x = k - Sigma^H`, `a = Sigma^A`): a spike stands where the first is `0`,
/// and the second over its slope is the spike's half-width. The faults `bar` and `htl_only` have no part here.
pub fn fe_cone(g: f64, p: f64, k: f64, u: f64, flt: &FeFault) -> (f64, f64, f64) {
    let (v, r) = (u * (2.0 * k + u), 1.0 + u / k); // k0^2 - K^2 and k0 / K
    let l = ((2.0 * k + u) / u).ln();
    let q = if flt.no_sh { 0.0 } else { g / (32.0 * k) };
    let (h0, hs) = (q * l, q * (r * l - 2.0));
    let (a0, a1) = i01(k, u);
    let a0 = if flt.no_i0 { 0.0 } else { a0 };
    let pre = g / (16.0 * PI * k);
    let (sa0, sas) = (pre * a1, pre * (r * a1 - v / (2.0 * k) * a0));
    // x0 - xs, x0 + xs; (sa0 - sas)(sa0 + sas); x0 - r xs
    let (xm, xp) = (u - q * (2.0 - u / k * l), 2.0 * k + u - h0 - hs);
    let a2 = pre * (v / (2.0 * k) * a0 - u / k * a1) * (sa0 + sas);
    let e = q * (v / (k * k) * l - 2.0 * r);
    let xa = pre * (a1 * e + v / (2.0 * k) * a0 * (k - hs));
    // x.p and a.p with k.p = (k0^2 - K^2) / 2
    let xdp = 0.5 * v + p * e - hs * v / (2.0 * k);
    let adp = pre * v * (p * (a0 * r / (2.0 * k) - a1 / (k * k)) + a1 * r / (2.0 * k) - a0 * v / (4.0 * k * k));
    let (x, y) = (xm * xp - a2, 2.0 * xa);
    let c = if flt.half { 2.0 } else { 4.0 };
    (c * (xdp * y - adp * x) / (x * x + y * y) * (n_f(k + u) + n_b(k - p + u)), x, y)
}
/// The range of `u` at `s = +1`.
pub fn range(p: f64, k: f64) -> (f64, f64) {
    (2.0 * (p - k).max(0.0), 2.0 * p)
}
/// Every spike, its place and half-width, from the cone to beyond the range.
pub fn spikes(g: f64, p: f64, k: f64, flt: &FeFault) -> Vec<(f64, f64)> {
    find(g, p, k, flt, true)
}
/// A scan in `ln u` for the changes of sign of `x^2 - a^2`, then bisection. At `K` far below `sqrt G` the two spikes stand closer than a step
/// of the scan, and no change of sign shows from one step to the next. So, with `close`, each least `|x^2 - a^2|` of the scan is followed
/// down between its neighbours: where the sign turns on the way, two spikes stand about that place.
fn find(g: f64, p: f64, k: f64, flt: &FeFault, close: bool) -> Vec<(f64, f64)> {
    let x = |u: f64| fe_cone(g, p, k, u, flt).1;
    let (lo, hi) = ((2.0 * k * (-30.0f64).exp()).min(g / k * 1e-4), 4.0 * (p + k));
    let n = 160;
    let step = (hi / lo).ln() / n as f64;
    let at: Vec<(f64, f64)> = (0..=n).map(|j| lo * (step * j as f64).exp()).map(|u| (u, x(u))).collect();
    // the spike between `c`, where the sign is `fc`'s, and `d`, where it is the other
    let spike = |mut c: f64, mut d: f64, fc: f64| {
        for _ in 0..100 {
            let m = (c * d).sqrt();
            if m <= c || m >= d {
                break;
            }
            if x(m) * fc > 0.0 { c = m } else { d = m }
        }
        let (w, e) = ((c * d).sqrt(), 1e-4 * c);
        (w, (fe_cone(g, p, k, w, flt).2 * 2.0 * e / (x(w + e) - x(w - e))).abs())
    };
    let mut out = vec![];
    for j in 1..=n {
        let ((a, fa), (b, fb)) = (at[j - 1], at[j]);
        if fa * fb < 0.0 {
            out.push(spike(a, b, fa));
        } else if close && j < n && fb * at[j + 1].1 > 0.0 && fb.abs() <= fa.abs().min(at[j + 1].1.abs()) {
            let (c, fc) = at[j + 1];
            // golden section, up to the first place on the other side of zero
            let f = |y: f64| x(y.exp()) * fa.signum();
            let r = 0.5 * (5f64.sqrt() - 1.0);
            let (mut l, mut h) = (a.ln(), c.ln());
            let (mut y, mut z) = (h - r * (h - l), l + r * (h - l));
            let (mut fy, mut fz) = (f(y), f(z));
            for _ in 0..60 {
                if fy.min(fz) < 0.0 {
                    break;
                }
                if fy < fz {
                    (h, z, fz) = (z, y, fy);
                    y = h - r * (h - l);
                    fy = f(y);
                } else {
                    (l, y, fy) = (y, z, fz);
                    z = l + r * (h - l);
                    fz = f(z);
                }
            }
            let (m, fm) = if fy < fz { (y.exp(), fy) } else { (z.exp(), fz) };
            if fm < 0.0 {
                out.extend([spike(a, m, fa), spike(m, c, -fc)]);
            }
        }
    }
    out
}
/// How `u` runs over one piece: `top e^-y` from the cone up to half the first spike's distance, or `w + h sinh t` about a spike.
#[derive(Clone, Copy)]
enum Run {
    Log { top: f64 },
    Spike { w: f64, h: f64 },
}
/// The instrument's rule: `u = top e^-y` next to the cone, where the integrand goes as `ln u`, and about each spike `u = w + h sinh t`, in
/// which the spike is as wide as its surroundings; two spikes meet at their geometric mean. In these variables the integrand is smooth. Short
/// pieces, each by the instrument's adaptive Gauss-Kronrod rule at its own relative tolerance, or to a tenth of it of the whole part, or to
/// its absolute floor `1e-14` a unit of `G` (the integrand goes as `G`; cells of `p` or `K` near `0` hold less than that and rounding).
pub fn above(g: f64, p: f64, k: f64, flt: &FeFault) -> f64 {
    on_spikes(g, p, k, flt, &spikes(g, p, k, flt))
}
fn on_spikes(g: f64, p: f64, k: f64, flt: &FeFault, sp: &[(f64, f64)]) -> f64 {
    let (a, b) = range(p, k);
    let (er, depth) = (*INNER_EREL.lock().unwrap(), DEPTH.load(Relaxed));
    let value = |run: Run, x: f64| {
        let (u, du) = match run {
            Run::Log { top } => { let u = top * (-x).exp(); (u, u) }
            Run::Spike { w, h } => (w + h * x.sinh(), h * x.cosh()),
        };
        let v = if u > 0.0 { fe_cone(g, p, k, u, flt).0 * du } else { 0.0 };
        if v.is_finite() {
            v
        } else {
            ZEROED.fetch_add(1, Relaxed);
            0.0
        }
    };
    let mut pieces: Vec<(Run, f64, f64)> = vec![];
    let top = sp.first().map_or(b, |s| 0.5 * s.0).min(b);
    if a < top {
        let (run, end) = (Run::Log { top }, if a > 0.0 { (top / a).ln() } else { 40.0 });
        let mut y = 0.0;
        while y < end {
            let n = (y + y.max(1.0)).min(end);
            pieces.push((run, y, n));
            y = n;
        }
    }
    let mut lo = a.max(top);
    for (i, &(w, h)) in sp.iter().enumerate() {
        let hi = sp.get(i + 1).map_or(b, |n| (w * n.0).sqrt().clamp(lo, b));
        if hi > lo {
            let (ta, tb) = (((lo - w) / h).asinh(), ((hi - w) / h).asinh());
            let n = ((tb - ta) / 1.5).ceil() as usize;
            pieces.extend((0..n).map(|j| (Run::Spike { w, h }, ta + (tb - ta) * j as f64 / n as f64, ta + (tb - ta) * (j + 1) as f64 / n as f64)));
        }
        lo = hi;
    }
    let first: Vec<(f64, f64)> = pieces.iter().map(|&(r, c, d)| gk15(&mut |x| value(r, x), c, d)).collect();
    PANELS.fetch_add(first.len() as u64, Relaxed);
    let least = (0.1 * er * first.iter().map(|f| f.0.abs()).sum::<f64>()).max(1e-14 * g.min(1.0)) / first.len().max(1) as f64;
    pieces.iter().zip(&first).map(|(&(r, c, d), &(v, e))| if e <= least.max(er * v.abs()) { v } else { adapt(&mut |x| value(r, x), c, d, least, er, depth) }).sum()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::join_rate2::fe_point_flt;
    use crate::join_rate2_gl::{above_gl, Rule};
    /// Points spread over `(0, 1)` by a golden-ratio walk, one sequence an axis.
    fn spread(i: usize, j: usize) -> f64 {
        (0.5 + (i as f64 + 1.0) * [0.618033988749895, 0.754877666246693, 0.569840290998053, 0.819172513396164][j]).fract()
    }
    fn at(i: usize) -> (f64, f64, f64, f64) {
        let g = 10f64.powf(-6.0 + 6.5 * spread(i, 0));
        let p = 10f64.powf(-2.0 + 3.0 * spread(i, 1));
        let k = 10f64.powf(-2.0 + 3.0 * spread(i, 2));
        (g, p, k, spread(i, 3))
    }
    // In each test the planted fault is held to the test's own bar, and fails it.
    #[test]
    fn the_cone_form_is_the_frozen_integrand() {
        // the frozen integrand in 60 figures at 24 points on and off the spikes (`conformance/unify/join_rate2_runs/spike_form.gp`, which
        // prints the check at 837): fault (none, half, no_i0, no_sh), G, p, K, u, value
        let points = [
            (0, 1e-06, 2.5, 9.0, 6.944442507063821e-09, 289.5234950259369),
            (0, 1e-05, 0.002, 0.05, 4e-09, 0.00010671682892753985),
            (0, 0.0001, 0.002, 0.05, 0.00012396757233620106, 505815.934079267),
            (0, 0.01, 1.0, 1.5, 0.00041608994837161965, 3772.3752072889006),
            (0, 0.2, 2.5, 9.0, 4.995, 4.325581784711358e-08),
            (0, 3.0, 1.0, 1.5, 1.998, 0.007354211486580032),
            (1, 1e-06, 0.02, 0.021, 4e-14, 0.024162754747313827),
            (1, 1e-05, 0.02, 0.021, 2.960970106820356e-05, 4568266.670226841),
            (1, 0.001, 0.3, 0.31, 0.00020107463368894242, 24774.83156644087),
            (1, 0.01, 0.3, 0.31, 0.0019794965582876985, 4269.4637633766615),
            (1, 0.2, 0.3, 0.31, 0.024067835570092434, 1.2830056670787697),
            (1, 1.0, 0.02, 0.021, 0.012, 0.018508956238308446),
            (2, 1e-06, 0.01, 0.7, 8.928680862175435e-08, -6597.90535909462),
            (2, 1e-05, 8.0, 8.1, 7.716036843568463e-08, -45921.20675769077),
            (2, 0.001, 0.01, 0.7, 2e-14, 3.3736695034581114e-05),
            (2, 0.01, 0.01, 0.7, 0.0008870665034716206, -719.7797485312248),
            (2, 0.2, 8.0, 8.1, 0.16, 0.020404804891738248),
            (2, 1.0, 8.0, 8.1, 0.012944172324511116, 0.3303151620996693),
            (3, 1e-06, 4.0, 3.9, 7.9922, 7.536141261054635e-12),
            (3, 1e-05, 0.3, 0.01, 0.586, 2.2443597420969352e-06),
            (3, 0.001, 4.0, 3.9, 0.20000780000000018, 0.0003691741919689263),
            (3, 0.01, 4.0, 3.9, 7.9922, 7.536141187199354e-08),
            (3, 0.2, 0.3, 0.01, 0.586, 0.044885065006188975),
            (3, 3.0, 4.0, 3.9, 0.20000780000000018, 1.1037908762818143),
        ];
        let modes = [FeFault::default(), FeFault { half: true, ..FeFault::default() }, FeFault { no_i0: true, ..FeFault::default() }, FeFault { no_sh: true, ..FeFault::default() }];
        // the bar is the instrument's own inner tolerance; the planted fault moves p by a part in a million
        let bar = *INNER_EREL.lock().unwrap();
        let worst = |move_p: f64| points.iter().map(|&(m, g, p, k, u, v)| (fe_cone(g, p * move_p, k, u, &modes[m]).0 / v - 1.0).abs()).fold(0.0, f64::max);
        assert!(worst(1.0) < bar, "worst {:e}", worst(1.0));
        assert!(worst(1.0 + 1e-6) > bar, "the planted fault passes: {:e}", worst(1.0 + 1e-6));
    }
    #[test]
    fn the_two_rules_agree_above_the_cone() {
        // the bar is the instrument's own inner tolerance
        let (flt, bar) = (FeFault::default(), *INNER_EREL.lock().unwrap());
        let (mut worst, mut planted) = (0f64, 0f64);
        for i in 0..600 {
            let (g, p, k, _) = at(i);
            let x = above(g, p, k, &flt);
            let y = above_gl(g, p, k, &flt, &Rule { order: 16, levels: 10 });
            worst = worst.max(((x - y) / y).abs());
            // the planted fault: amendment 1's rule, adaptive in k0
            let (a, b) = range(p, k);
            let z = adapt(&mut |k0| fe_point_flt(g, 1.0, p, k, k0, &flt), k + a, k + b, 1e-14, 1e-7, 40);
            planted = planted.max(((z - y) / y).abs());
        }
        assert!(worst < bar, "worst {worst:e}");
        assert!(planted > bar, "the planted fault passes: {planted:e}");
    }
    #[test]
    fn two_spikes_closer_than_a_step_are_found() {
        // `K` from `1e-4` to `0.1` of `sqrt G`, `p` such that a spike stands inside the range, `(2p - 2K, 2p)` there. Both spikes stand near
        // `u = sqrt(G) / 4`. Two of the three terms of `x.p` are differences good to a few `1.1e-16 (u / K)^2`, and the three cancel to a
        // part `K / u` of themselves, so a cell holds to about `4 x 1.1e-16 (u / K)^3`. That is added to the instrument's own inner
        // tolerance. The planted fault is the scan alone.
        let (flt, bar) = (FeFault::default(), *INNER_EREL.lock().unwrap());
        let (mut worst, mut planted) = (0f64, 0f64);
        for i in 0..600 {
            let g = 10f64.powf(-6.0 + 6.5 * spread(i, 0));
            let k = g.sqrt() * 10f64.powf(-4.0 + 3.0 * spread(i, 1));
            let w = find(g, g.sqrt(), k, &flt, true).last().unwrap().0;
            let p = 0.5 * w + k * (0.05 + 0.9 * spread(i, 2));
            let room = bar + 2.0 * f64::EPSILON * (0.25 * g.sqrt() / k).powi(3);
            let y = above_gl(g, p, k, &flt, &Rule { order: 16, levels: 10 });
            let by = |close: bool| ((on_spikes(g, p, k, &flt, &find(g, p, k, &flt, close)) - y) / y).abs() / room;
            (worst, planted) = (worst.max(by(true)), planted.max(by(false)));
        }
        assert!(worst < 1.0, "worst {worst:e}");
        assert!(planted > 1.0, "the planted fault passes: {planted:e}");
    }
    #[test]
    fn the_two_signs_are_one_number() {
        let (mut worst, mut planted) = (0f64, 0f64);
        for i in 0..4000 {
            let (g, p, k, z) = at(i);
            let lo = (k - p).abs();
            // k0 in (-K, p - |K - p|) below the cone and in (p + |K - p|, K + 2p) above it
            let (a, b) = if i % 2 == 0 { (-k, p - lo) } else { (p + lo, k + 2.0 * p) };
            let k0 = a + (b - a) * (0.01 + 0.98 * z);
            let f = |s: f64, k0: f64| fe_point_flt(g, s, p, k, k0, &FeFault::default());
            let (x, y) = (f(1.0, k0), -f(-1.0, -k0));
            // the sizes the sum of the two terms is made of, `n_F + n_B` at weak arguments among them
            let room = 1e-9 * (1.0 + (k0 / k).powi(2)) * (1.0 + 1.0 / (k0 - p).abs());
            worst = worst.max(((x - y) / x).abs() / room);
            // the planted fault: one sign taken the other way
            planted = planted.max(((x + y) / x).abs() / room);
        }
        assert!(worst < 1.0, "worst {worst:e}");
        assert!(planted > 1.0, "the planted fault passes: {planted:e}");
    }
}

//! HAND-3 (`conformance/unify/HAND3_STAKE.md`): the referee's pointwise checks of the read inside light's loop. No integral over the
//! zone is taken and no value of `Z_E`, `Z_B` or `delta_gamma` is computed.
use holon_unify::lorentz::C;
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

struct Lcg(u64);
impl Lcg {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn k(&mut self) -> [f64; 3] {
        [(2.0 * self.next() - 1.0) * PI, (2.0 * self.next() - 1.0) * PI, (2.0 * self.next() - 1.0) * PI]
    }
}

fn nodes() -> Vec<[f64; 3]> {
    let mut v = vec![[0.0; 3]];
    for a in 0..3 { for m in [1.0, -1.0, 2.0, -2.0] { let mut k = [0.0; 3]; k[a] = m * PI / 3.0; v.push(k); } }
    for m in 1..8 { v.push([(m & 1) as f64 * PI, (m >> 1 & 1) as f64 * PI, (m >> 2 & 1) as f64 * PI]); }
    let th = ((5.0f64.sqrt() - 1.0) / 2.0).asin();
    for m in 0..8 {
        let e = [if m & 1 == 1 { -1.0 } else { 1.0 }, if m >> 1 & 1 == 1 { -1.0 } else { 1.0 }, if m >> 2 & 1 == 1 { -1.0 } else { 1.0 }];
        v.push([e[0] * PI / 2.0, e[1] * PI / 2.0, e[2] * PI / 2.0]);
        if e[0] * e[1] * e[2] < 0.0 { v.push([e[0] * th, e[1] * th, e[2] * th]); v.push([e[0] * (PI - th), e[1] * (PI - th), e[2] * (PI - th)]); }
    }
    v
}

fn main() {
    let beat = beat_list();
    let mut red = 0;
    let fields = [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)];

    // C1: with the read off the integrand is HAND-1's
    let mut r = Lcg(5);
    let mut worst = 0.0f64;
    for _ in 0..20 {
        let (k, j, q) = (r.k(), (r.next() * 3.0) as usize % 3, 0.0125 + 0.3 * r.next());
        let mut qv = [0.0; 3];
        qv[j] = q;
        for f in fields {
            let a = pol_integrand_read(&beat, f, qv, k, &ReadOn { delta: 0.0, h: 0.0 });
            let b = pol_integrand_l(&beat, f, qv, k, &PolPlant::default());
            worst = worst.max((a[0] - b[0]).abs() / (1.0 + b[0].abs()));
        }
    }
    println!("C1  read off against HAND-1's integrand, 20 points x 4 fields: largest relative difference {:.2e}  {}", worst, if worst <= 1e-10 { "ok" } else { red += 1; "RED" });

    // C2: two unturned things keep everything, at any read strength: S = 1 / (1 - z)
    let mut worst = 0.0f64;
    for i in 0..20 {
        let z = C::exp_i(0.1 + 0.3 * i as f64);
        let s = pair_kept_sum(0.0, 0.0, 0.02 * (1 + i) as f64, z);
        let w = (C::ONE - z).inv();
        worst = worst.max(((s.re - w.re).powi(2) + (s.im - w.im).powi(2)).sqrt());
    }
    println!("C2  two unturned things, 20 read strengths: |S - 1 / (1 - z)| at most {:.2e}  {}", worst, if worst <= 1e-12 { "ok" } else { red += 1; "RED" });

    // C3: the closed form against the sum over beats
    let mut worst = 0.0f64;
    let n = [(PI / 3.0).sin(), 0.0, (PI / 3.0).cos()];
    for i in 0..10 {
        let (p1, p2, h, z) = (0.3 + 0.2 * i as f64, 0.11 * i as f64, 0.05, C::exp_i(0.7 * i as f64));
        let (m1, m2) = (beat_matrix(p1, h), beat_matrix(p2, h));
        let ap = |m: &[[f64; 3]; 3], v: [f64; 3]| [0, 1, 2].map(|a| m[a][0] * v[0] + m[a][1] * v[1] + m[a][2] * v[2]);
        let (mut v1, mut v2, mut zt, mut tot) = (n, n, C::ONE, C::ZERO);
        for _ in 0..4000 {
            let c1: f64 = (0..3).map(|a| n[a] * v1[a]).sum();
            let c2: f64 = (0..3).map(|a| n[a] * v2[a]).sum();
            tot = tot + zt.scale(c1 * c2);
            v1 = ap(&m1, v1);
            v2 = ap(&m2, v2);
            zt = zt * z;
        }
        let s = pair_kept_sum(p1, p2, h, z);
        worst = worst.max(((s.re - tot.re).powi(2) + (s.im - tot.im).powi(2)).sqrt());
    }
    println!("C3  the closed form against 4,000 beats summed, 10 cases: largest difference {:.2e}  {}", worst, if worst <= 1e-9 { "ok" } else { red += 1; "RED" });

    // C4: at the beat's nodes, how many beats a pair lasts, S(1) = sum_t c(t)^2
    for (name, delta, h) in [("the record's standing read (delta = 3/512, h = 2/512)", 3.0 / 512.0, 2.0 / 512.0), ("delta = 0.06, h = 0.04", 0.06, 0.04), ("delta = 0.12, h = 0.08", 0.12, 0.08)] {
        let (mut lo, mut hi, mut origin) = (f64::INFINITY, 0.0f64, 0.0);
        for k in nodes() {
            let g = turn_g(&beat, k);
            if g < 1e-9 {
                origin = pair_kept_sum(0.0, 0.0, h, C::exp_i(1e-3)).re; // 1 / (1 - z) has real part 1/2 on the unit circle
                continue;
            }
            let s = pair_kept_sum(delta * g, delta * g, h, C::ONE);
            lo = lo.min(s.re);
            hi = hi.max(s.re);
        }
        println!("C4  {name}: a pair at one of the 35 nodes lasts {:.2} to {:.2} beats in all; at the origin the sum has no end (real part {:.3} beside z = 1)  {}", lo, hi, origin, if hi.is_finite() && lo > 0.0 { "ok" } else { red += 1; "RED" });
        println!("    times h: {:.4} to {:.4}", lo * h, hi * h);
    }
    println!("{}", if red == 0 { "ALL POINTWISE CHECKS GREEN" } else { "RED" });
    std::process::exit(if red == 0 { 0 } else { 1 });
}

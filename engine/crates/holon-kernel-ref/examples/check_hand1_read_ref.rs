//! Stage A2 (`engine/kernel/SPEC_HAND1_READ.md` section 7), on the bit referee: the mathematics check against
//! `holon_unify::lorentz3`, then `HAND3_STAKE.md`'s pointwise gates G-R1, G-R2, G-R3 with their plants. Pointwise only:
//! no integral over the zone is taken and no value of `E2`, `Z_E`, `Z_B` or `Delta` is formed.
use holon_kernel_ref::hand1 as h1;
use holon_unify::lorentz::C;
use holon_unify::lorentz3 as l3;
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

fn cabs(a: [f64; 2]) -> f64 {
    (a[0] * a[0] + a[1] * a[1]).sqrt()
}
fn cdiff(a: [f64; 2], b: [f64; 2]) -> f64 {
    cabs([a[0] - b[0], a[1] - b[1]])
}
fn c2(z: C) -> [f64; 2] {
    [z.re, z.im]
}

const READS: [(f64, f64); 5] = [(0.0, 0.0), (0.0, 0.02), (0.0075, 0.005), (0.015, 0.01), (0.03, 0.02)];
const QMAGS: [f64; 3] = [0.4, 0.0125, 7.8125e-5];

/// G-R1's 4,096 points: `(k, q, field, h)`.
fn gr1_points() -> Vec<([f64; 3], [f64; 3], usize, f64)> {
    let mut r = Lcg(1);
    (0..4096)
        .map(|i| {
            let k = r.k();
            let j = ((3.0 * r.next()).floor() as usize) % 3;
            let q = 0.001 * 400f64.powf(r.next());
            let mut qv = [0.0; 3];
            qv[j] = q;
            (k, qv, i % 4, if i % 2 == 0 { 0.0 } else { 0.02 })
        })
        .collect()
}

fn main() {
    let mut red = 0;
    let mut say = |name: &str, v: f64, bar: f64, want_over: bool, what: &str| {
        let ok = if want_over { v > bar } else { v <= bar };
        if !ok {
            red += 1;
        }
        println!("{name}  {what}: {v:.3e} ({} {bar:.0e})  {}", if want_over { "must exceed" } else { "bar" }, if ok { "ok" } else { "RED" });
    };
    assert_eq!(h1::N0.to_bits(), (PI / 3.0).sin().to_bits(), "N0 is not the platform's sin(pi/3)");
    assert_eq!(h1::N2.to_bits(), (PI / 3.0).cos().to_bits(), "N2 is not the platform's cos(pi/3)");
    for h in [0.005f64, 0.01, 0.02] {
        println!("eps for h = {h}: {:e}  bits 0x{:016x}", (-h).exp(), (-h).exp().to_bits());
    }

    // ---- the mathematics check: the two sums
    let mut r = Lcg(0x4831_2029);
    let (mut w0, mut w1) = (0.0f64, 0.0f64);
    for _ in 0..4096 {
        let (p1, p2, h, t) = (0.9 * r.next(), 0.9 * r.next(), 0.005 + 0.195 * r.next(), 0.05 + (2.0 * PI - 0.1) * r.next());
        let (z, eps) = (C::exp_i(t), (-h).exp());
        let (a, b) = (c2(h1::pair_sum(p1, p2, eps, z, 0)), c2(l3::pair_kept_sum(p1, p2, h, z)));
        w0 = w0.max(cdiff(a, b) / (1.0 + cabs(b)));
        let (a, b) = (c2(h1::line_sum(p1, p2, eps, z, 0)), c2(l3::line_kept_sum(p1, p2, h, z)));
        w1 = w1.max(cdiff(a, b) / (1.0 + cabs(b)));
    }
    say("M1 ", w0, 1e-10, false, "the pair's sum against holon_unify, 4,096 cases, largest difference over 1 + |S|");
    say("M2 ", w1, 1e-10, false, "the line's sum against holon_unify, 4,096 cases, largest difference over 1 + |S|");

    // ---- the mathematics check: the integrand
    let lists = [(0usize, l3::beat_list()), (1, l3::beat_rev_list()), (4, l3::frame_list())];
    let fields = [l3::FieldL::Phi, l3::FieldL::A(0), l3::FieldL::A(1), l3::FieldL::A(2)];
    let mut r = Lcg(0x4831_202a);
    let (mut w0, mut w1, mut notfinite) = (0.0f64, 0.0f64, 0usize);
    for (lid, list) in &lists {
        for i in 0..4096usize {
            let k = r.k();
            let field = i % 4;
            let qc = (i / 4) % 10;
            let mut q = [0.0; 3];
            if qc < 9 {
                q[qc % 3] = QMAGS[qc / 3];
            }
            let (delta, h) = READS[(i / 40) % 5];
            let rd = l3::ReadOn { delta, h };
            let eps = (-h).exp();
            let a = h1::pol_integrand_read(*lid, field, 0, q, k, delta, eps, 0, 0);
            let b = l3::pol_integrand_read(list, fields[field], q, k, &rd);
            if !(cabs(a).is_finite() && cabs(b).is_finite()) {
                notfinite += 1;
                continue;
            }
            w0 = w0.max(cdiff(a, b) / (1.0 + cabs(b)));
            let a = h1::pol_integrand_read(*lid, field, 0, q, k, delta, eps, 1, 0);
            let b = l3::pol_integrand_line(list, fields[field], q, k, &rd);
            w1 = w1.max(cdiff(a, b) / (1.0 + cabs(b)));
        }
    }
    say("M3 ", w0, 1e-10, false, "the integrand, weight 0, against holon_unify, 12,288 points, largest difference over 1 + |value|");
    say("M4 ", w1, 1e-10, false, "the integrand, weight 1, against holon_unify, 12,288 points, largest difference over 1 + |value|");
    say("M5 ", notfinite as f64, 0.0, false, "points of that set that are not finite");

    // ---- G-R1: the read off is HAND-1's integrand
    let pts = gr1_points();
    for weight in 0..2u32 {
        let (mut worst, mut planted) = (0.0f64, 0.0f64);
        for (k, q, field, h) in &pts {
            let eps = (-h).exp();
            let b = h1::pol_integrand(0, *field, 0, *q, *k);
            let a = h1::pol_integrand_read(0, *field, 0, *q, *k, 0.0, eps, weight, 0);
            worst = worst.max(cdiff(a, b) / (1.0 + cabs(b)));
            let a = h1::pol_integrand_read(0, *field, 0, *q, *k, 0.0, eps, weight, h1::RPLANT_R1);
            planted = planted.max(cdiff(a, b) / (1.0 + cabs(b)));
        }
        say(&format!("G-R1 weight {weight}"), worst, 1e-13, false, "read off against HAND-1's integrand, 4,096 points on the beat, largest difference over 1 + |value|");
        say(&format!("P-R1 weight {weight}"), planted, 1e-3, true, "the same with the sum's first term scaled");
    }

    // ---- G-R2: two unturned things keep everything
    for weight in 0..2u32 {
        let (mut worst, mut planted) = (0.0f64, 0.0f64);
        for i in 0..20 {
            let z = C::exp_i(0.1 + 0.3 * i as f64);
            let eps = (-(0.02 * (1 + i) as f64)).exp();
            let w = c2((C::ONE - z).inv());
            let f = |rp: u32| c2(if weight == 0 { h1::pair_sum(0.0, 0.0, eps, z, rp) } else { h1::line_sum(0.0, 0.0, eps, z, rp) });
            worst = worst.max(cdiff(f(0), w));
            planted = planted.max(cdiff(f(h1::RPLANT_R2), w));
        }
        say(&format!("G-R2 weight {weight}"), worst, 1e-12, false, "two unturned things, 20 read strengths, |S - 1 / (1 - z)|");
        say(&format!("P-R2 weight {weight}"), planted, 1e-2, true, "the same with the keep applied along n as well");
    }

    // ---- G-R3: the closed form against the beats summed by this check's own text
    let n = [(PI / 3.0).sin(), 0.0, (PI / 3.0).cos()];
    let ap = |m: &[[f64; 3]; 3], v: [f64; 3]| [0, 1, 2].map(|a| m[a][0] * v[0] + m[a][1] * v[1] + m[a][2] * v[2]);
    let dot = |v: [f64; 3]| n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    for (weight, beats, name, bar, over) in [(0u32, 4000usize, "G-R3", 1e-9, false), (0, 10, "P-R3", 1e-2, true), (1, 4000, "G-R3", 1e-9, false), (1, 10, "P-R3", 1e-2, true)] {
        let mut worst = 0.0f64;
        for i in 0..10 {
            let z = C::exp_i(0.7 * i as f64);
            let (p1, p2, h) = if weight == 0 { (0.3 + 0.2 * i as f64, 0.11 * i as f64, 0.05) } else { (0.2 + 0.31 * i as f64, 0.2 + 0.31 * i as f64, 0.05) };
            let (m1, m2) = (l3::beat_matrix(p1, h), l3::beat_matrix(p2, h));
            let (mut v1, mut v2, mut zt, mut tot) = (n, n, C::ONE, C::ZERO);
            for _ in 0..beats {
                tot = tot + zt.scale(if weight == 0 { dot(v1) * dot(v2) } else { dot(v1) });
                v1 = ap(&m1, v1);
                v2 = ap(&m2, v2);
                zt = zt * z;
            }
            let eps = (-h).exp();
            let s = if weight == 0 { h1::pair_sum(p1, p2, eps, z, 0) } else { h1::line_sum(p1, p2, eps, z, 0) };
            worst = worst.max(cdiff(c2(s), c2(tot)));
        }
        say(&format!("{name} weight {weight}"), worst, bar, over, &format!("the closed form against {beats} beats summed, 10 cases, largest difference"));
    }

    // ---- P-R1b: the hole's turn used for both things, at the stake's point
    let (k, q, delta, eps) = ([0.3, -0.7, 1.1], [0.4, 0.0, 0.0], 0.03, (-0.02f64).exp());
    let (phi0, phiq, z) = h1::pair_args(0, q, k, delta);
    say("P-R1b weight 0", cdiff(c2(h1::pair_sum(phi0, phiq, eps, z, 0)), c2(h1::pair_sum(phi0, phi0, eps, z, 0))), 1e-4, true, "S at k = (0.3, -0.7, 1.1), q = (0.4, 0, 0), h = 0.02, delta = 0.03 with the hole's turn for both");
    say("P-R1b weight 1", cdiff(c2(h1::line_sum(phiq, phi0, eps, z, 0)), c2(h1::line_sum(phi0, phi0, eps, z, 0))), 1e-4, true, "the same for the line");
    let a = h1::pol_integrand_read(0, 0, 0, q, k, delta, eps, 0, 0);
    let b = h1::pol_integrand_read(0, 0, 0, q, k, delta, eps, 0, h1::RPLANT_R1B);
    say("P-R1b integrand", cdiff(a, b), 1e-4, true, "the scalar field's integrand at that point with the plant bit");

    // ---- P-R2b: the read's axis put along z, at G-R1's first 20 points with the read on
    for weight in 0..2u32 {
        let (mut lo, mut hi, mut over) = (f64::INFINITY, 0.0f64, 0);
        for (k, q, field, _) in pts.iter().take(20) {
            let a = h1::pol_integrand_read(0, *field, 0, *q, *k, 0.03, eps, weight, 0);
            let b = h1::pol_integrand_read(0, *field, 0, *q, *k, 0.03, eps, weight, h1::RPLANT_R2B);
            let d = cdiff(a, b);
            lo = lo.min(d);
            hi = hi.max(d);
            if d > 1e-4 {
                over += 1;
            }
        }
        say(&format!("P-R2b weight {weight}"), hi, 1e-4, true, &format!("the read's axis along z at 20 points with h = 0.02, delta = 0.03: {over} of 20 moved by more than 1e-4, smallest {lo:.3e}, largest"));
    }
    println!("{}", if red == 0 { "ALL GREEN" } else { "RED" });
    std::process::exit(if red == 0 { 0 } else { 1 });
}

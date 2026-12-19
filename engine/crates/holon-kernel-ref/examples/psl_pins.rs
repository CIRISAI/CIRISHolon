//! G-BIT's pins for tier PSL (`engine/kernel/SPEC_PARTNER_SPEED_L.md` section 4; stake b7dc0d4c): the referee
//! `holon_kernel_ref::psl` on raw f64 bits, written as JSON for `engine/kernel/psl/psl_gates.mjs` to compare against the
//! kernel byte for byte. F3 at lambda = 1 unless named.
//!   point: 120 modes (100 on the zone, 20 on the ball's spheres), at each the driver's 13 momenta (HAND-6's step rule) on
//!          each of the four fields, 52 integrands; (c, sn) at the three modes of calls j = 1 and j = 14;
//!   vars:  20 of those modes under P-W2, under P-CHARGE, at form 0 and at form 5;
//!   mats:  40 modes on each field (q = 0 at the first 20, q = h e_0 at the next 20);
//!   pen:   40 modes at P-CHARGE off and 10 at P-CHARGE on, phi drawn after each mode;
//!   pbit:  the first 20 modes' 52 integrands with one ulp in K_b (P-BIT, the plant G-BIT must convict).
//! With `forms`, prints instead the beside check of the contract's closed forms against the stake's item-4 formulas
//! (no gate): I^sel_phi against -18 [cot w - (1/2) sum cot((w + w')/2)] with w = atan2(sn, c) in std's arithmetic, and
//! I^sel_A against partner_link.rs's f'(kappa) tr K2 + sum (1/2) f'[kappa, kappa_g] tr(K1 K1^dagger) with kappa from K0.
//! usage: psl_pins > pins_psl.json;  psl_pins forms
use holon_kernel_ref::psl::{self, SELP_PCHARGE};
use std::f64::consts::PI;

struct Lcg(u64);
impl Lcg {
    /// x = (1103515245 x + 12345) mod 2^31, u = x / 2^31
    fn u(&mut self) -> f64 {
        self.0 = (self.0.wrapping_mul(1103515245).wrapping_add(12345)) % 2147483648;
        self.0 as f64 / 2147483648.0
    }
}
fn hx(x: f64) -> String { format!("\"{:016x}\"", x.to_bits()) }
fn arr(v: &[f64]) -> String { format!("[{}]", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(",")) }

const HMAX: f64 = 0.0009765625;
fn step(k: [f64; 3]) -> f64 {
    let r = ((k[0] * k[0] + k[1] * k[1]) + k[2] * k[2]).sqrt();
    let h = r / 64.0;
    if h < HMAX { h } else { HMAX }
}
/// the driver's call j = 13 f + c
fn call(j: usize, h: f64) -> (usize, [f64; 3]) {
    let (f, c) = (j / 13, j % 13);
    let mut q = [0.0f64; 3];
    if c > 0 {
        let (x, s) = ((c - 1) / 4, (c - 1) % 4);
        let h2 = h * 0.5;
        q[x] = match s { 0 => h, 1 => -h, 2 => h2, _ => -h2 };
    }
    (f, q)
}

fn modes() -> Vec<[f64; 3]> {
    let mut r = Lcg(0x4249);
    let mut ks = Vec::new();
    for _ in 0..100 {
        ks.push([(2.0 * r.u() - 1.0) * PI, (2.0 * r.u() - 1.0) * PI, (2.0 * r.u() - 1.0) * PI]);
    }
    for &rad in &[1e-3, 2e-3, 5e-3, 1e-2, 2e-2, 5e-2, 0.1, 0.2, 0.4, 0.8] {
        for _ in 0..2 {
            let ct = 2.0 * r.u() - 1.0;
            let ph = 2.0 * PI * r.u();
            let st = (1.0 - ct * ct).sqrt();
            ks.push([rad * st * ph.cos(), rad * st * ph.sin(), rad * ct]);
        }
    }
    ks
}

fn point52(k: [f64; 3], plants: u32, selp: u32, form: i32, bit: bool) -> (Vec<f64>, Vec<f64>) {
    let h = step(k);
    let mut is = Vec::with_capacity(52);
    let mut cs = Vec::new();
    for j in 0..52 {
        let (f, q) = call(j, h);
        let o = psl::psl_point(f, plants, selp, form, 1.0, q, k, bit);
        is.push(o.i);
        if j == 1 || j == 14 {
            for (c, s) in o.cs { cs.push(c); cs.push(s); }
        }
    }
    (is, cs)
}

fn t2(v: &mut Vec<f64>, t: &psl::T2) {
    for i in 0..2 { for j in 0..2 { v.push(t[i][j].re); v.push(t[i][j].im); } }
}

fn forms() {
    // the stake's formulas in std's arithmetic: item 4's pair form with w = atan2(sn, c); partner_link's link energy
    let fp = |x: f64| -1.0 / (4.0 - x * x).sqrt();
    let fpp = |x: f64| -x / (4.0 - x * x).powf(1.5);
    let dd = |a: f64, b: f64| if (a - b).abs() < 1e-9 { fpp(0.5 * (a + b)) } else { (fp(a) - fp(b)) / (a - b) };
    let cot = |x: f64| x.cos() / x.sin();
    let ks = modes();
    let (mut wphi, mut wa) = (0.0f64, 0.0f64);
    let (mut sphi, mut sa) = (0.0f64, 0.0f64);
    for k in ks.iter().take(100) {
        for &qa in &[0.3, 0.05, 0.01] {
            let q = [qa, 0.0, 0.0];
            let o = psl::psl_point(0, 0, 0, 3, 1.0, q, *k, false);
            let w: Vec<f64> = o.cs.iter().map(|(c, s)| s.atan2(*c)).collect();
            let want = -18.0 * (cot(w[0]) - 0.5 * (cot(0.5 * (w[0] + w[1])) + cot(0.5 * (w[0] + w[2]))));
            wphi = wphi.max((o.i - want).abs() / (1.0 + want.abs()));
            sphi = sphi.max(want.abs());
            for field in 1..=3usize {
                let o = psl::psl_point(field, 0, 0, 3, 1.0, q, *k, false);
                let m = psl::psl_mats(field, 0, 0, 3, 1.0, q, *k, false);
                let v = holon_kernel_ref::hand5::vertices5f(3, field, 0, 1.0, q, *k);
                let kap = m.k0[0][0].re;
                let kq: Vec<f64> = (0..2).map(|g| psl::herm(&psl::ts(&v.w0q[g]))[0][0].re).collect();
                let k2 = m.k2;
                let mut e = fp(kap) * (k2[0][0].re + k2[1][1].re);
                for g in 0..2 { e += 0.5 * dd(kap, kq[g]) * psl::hs(&m.k1[g]); }
                wa = wa.max((o.i - e).abs() / (1.0 + e.abs()));
                sa = sa.max(e.abs());
            }
        }
    }
    println!("forms (beside, no gate): 100 zone modes x q = 0.3, 0.05, 0.01 along e_0, F3, lambda = 1");
    println!("  I^sel_phi (pair form, c/sn) against -18 [cot w - (1/2) sum cot((w + w')/2)], w = atan2(sn, c): worst |diff| / (1 + |I|) {wphi:.3e} (largest |I| {sphi:.3e})");
    println!("  I^sel_A (fp, dd closed forms) against partner_link's f'(kappa) tr K2 + sum (1/2) f'[kappa, kappa_g] hs, kappa from K0: worst |diff| / (1 + |I|) {wa:.3e} (largest |I| {sa:.3e})");
}

fn main() {
    if std::env::args().nth(1).as_deref() == Some("forms") { forms(); return; }
    let ks = modes();
    let mut out = String::from("{\"tier\":\"PSL line L\",\"lam\":1.0,\n\"point\":[\n");
    for (i, k) in ks.iter().enumerate() {
        let (is, cs) = point52(*k, 0, 0, 3, false);
        out.push_str(&format!("{}{{\"k\":{},\"pl\":0,\"sp\":0,\"f\":3,\"I\":{},\"cs\":{}}}", if i > 0 { ",\n" } else { "" }, arr(k), arr(&is), arr(&cs)));
    }
    out.push_str("\n],\n\"vars\":[\n");
    let mut first = true;
    for &(pl, sp, form) in &[(1u32, 0u32, 3i32), (0, SELP_PCHARGE, 3), (0, 0, 0), (0, 0, 5)] {
        for k in ks.iter().take(20) {
            let (is, cs) = point52(*k, pl, sp, form, false);
            out.push_str(&format!("{}{{\"k\":{},\"pl\":{pl},\"sp\":{sp},\"f\":{form},\"I\":{},\"cs\":{}}}", if first { "" } else { ",\n" }, arr(k), arr(&is), arr(&cs)));
            first = false;
        }
    }
    out.push_str("\n],\n\"mats\":[\n");
    let mut first = true;
    for (i, k) in ks.iter().take(40).enumerate() {
        let q = if i < 20 { [0.0, 0.0, 0.0] } else { [step(*k), 0.0, 0.0] };
        for field in 0..4usize {
            let m = psl::psl_mats(field, 0, 0, 3, 1.0, q, *k, false);
            let mut v = Vec::new();
            t2(&mut v, &m.k0); t2(&mut v, &m.k2); t2(&mut v, &m.k1[0]); t2(&mut v, &m.k1[1]);
            for (c, s) in m.cs { v.push(c); v.push(s); }
            for a in 0..4 { for b in 0..4 { v.push(m.p.m[a][b].re); v.push(m.p.m[a][b].im); } }
            out.push_str(&format!("{}{{\"field\":{field},\"q\":{},\"k\":{},\"out\":{}}}", if first { "" } else { ",\n" }, arr(&q), arr(k), arr(&v)));
            first = false;
        }
    }
    out.push_str("\n],\n\"pen\":[\n");
    let mut r = Lcg(0x5045);
    let mut first = true;
    for (i, k) in ks.iter().take(40).enumerate() {
        let phi = (r.u() - 0.5) / 2.0;
        for &sp in if i < 10 { &[0u32, SELP_PCHARGE][..] } else { &[0u32][..] } {
            let p = psl::psl_pencil(sp, 3, 1.0, phi, *k, false);
            out.push_str(&format!("{}{{\"sp\":{sp},\"phi\":{},\"k\":{},\"out\":{}}}", if first { "" } else { ",\n" }, hx(phi), arr(k), arr(&[p.thp, p.thm, p.c, p.sn, p.ct])));
            first = false;
        }
    }
    out.push_str("\n],\n\"pbit\":[\n");
    for (i, k) in ks.iter().take(20).enumerate() {
        let (is, cs) = point52(*k, 0, 0, 3, true);
        out.push_str(&format!("{}{{\"k\":{},\"pl\":0,\"sp\":0,\"f\":3,\"I\":{},\"cs\":{}}}", if i > 0 { ",\n" } else { "" }, arr(k), arr(&is), arr(&cs)));
    }
    out.push_str("\n]}\n");
    print!("{out}");
}

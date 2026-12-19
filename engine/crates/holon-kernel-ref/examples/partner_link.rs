//! PARTNER-SPEED-1 item 4, the link half of the numbers host (`conformance/unify/PARTNER_SPEED1_DERIVATIONS.md`): the
//! selectrons' second-order static energy in a static field, from the word's four-band matrices
//! (`holon_kernel_ref::hand5::vertices5f`, HAND-5 with HAND-8's form F3, from `origin/unify/hand8-referee` at ca3eb207).
//!   K0(k) = (1/2)(tr_s W0 + h.c.) = kappa_k 1;  K2(k) = (1/2)(tr_s V2 + h.c.);  K1_g = (1/2)(tr_s OUT_g + (tr_s BACK_g)^dagger)
//!   E2sel(k; q) = f'(kappa_k) tr K2 + sum_g (1/2) f'[kappa_k, kappa_{k+qs_g}] tr(K1_g K1_g^dagger),  f(x) = arccos(x/2)
//! Gates: G-K0 (the zero field, PartnerTrace), G-CHARGE (a uniform scalar is a phase on the word's frame: the selectrons'
//! charge per beat), G-MASSLESS (a uniform link: the zone mean zero), G-WARD (a longitudinal link is pure gauge: the zone
//! mean falls as q^4, against q^2 for a transverse link). Plants: P-K0 (the Hermitian part dropped), P-WARD (HAND-5's
//! P-W2, the mass undressed).
//! usage: cargo run --release -p holon-kernel-ref --example partner_link [-- N]
use holon_kernel_ref::hand5::{vertices5f, M4, PLANT_PW2};
use holon_unify::lorentz::C;

type T2 = [[C; 2]; 2];
const FORM: i32 = 3; // HAND-8's F3, the compounded K_b
const LAM: f64 = 1.0;

fn tr_s(m: &M4) -> T2 {
    let mut t = [[C::new(0.0, 0.0); 2]; 2];
    for b in 0..2 { for bp in 0..2 { t[b][bp] = m.m[2 * b][2 * bp] + m.m[2 * b + 1][2 * bp + 1]; } }
    t
}
fn adj(t: &T2) -> T2 { let mut r = [[C::new(0.0, 0.0); 2]; 2]; for i in 0..2 { for j in 0..2 { r[i][j] = C::new(t[j][i].re, -t[j][i].im); } } r }
fn add(a: &T2, b: &T2) -> T2 { let mut r = *a; for i in 0..2 { for j in 0..2 { r[i][j] = a[i][j] + b[i][j]; } } r }
fn half(a: &T2) -> T2 { let mut r = *a; for i in 0..2 { for j in 0..2 { r[i][j] = C::new(0.5 * a[i][j].re, 0.5 * a[i][j].im); } } r }
fn herm(t: &T2) -> T2 { half(&add(t, &adj(t))) }
fn tr(a: &T2) -> f64 { a[0][0].re + a[1][1].re }
fn hs(a: &T2) -> f64 { let mut s = 0.0; for i in 0..2 { for j in 0..2 { s += a[i][j].re * a[i][j].re + a[i][j].im * a[i][j].im; } } s }
fn fp(x: f64) -> f64 { -1.0 / (4.0 - x * x).sqrt() }
fn fpp(x: f64) -> f64 { -x / (4.0 - x * x).powf(1.5) }
fn dd(a: f64, b: f64) -> f64 { if (a - b).abs() < 1e-9 { fpp(0.5 * (a + b)) } else { (fp(a) - fp(b)) / (a - b) } }

/// The selectrons' second-order energy at one point, and the zero-field residual of K0.
fn e2sel(field: usize, plants: u32, q: [f64; 3], k: [f64; 3], drop_herm: bool) -> (f64, f64, f64) {
    let v = vertices5f(FORM, field, plants, LAM, q, k);
    let k0 = if drop_herm { tr_s(&v.w0k) } else { herm(&tr_s(&v.w0k)) };
    let kap = k0[0][0].re;
    let res = (k0[0][1].re.abs() + k0[0][1].im.abs() + k0[1][0].re.abs() + k0[1][0].im.abs() + (k0[1][1].re - kap).abs() + k0[0][0].im.abs() + k0[1][1].im.abs()).max(0.0);
    let k2 = herm(&tr_s(&v.v2));
    let mut e = fp(kap) * tr(&k2);
    for g in 0..2 {
        let kq = herm(&tr_s(&v.w0q[g]))[0][0].re;
        let k1 = half(&add(&tr_s(&v.outs[g]), &adj(&tr_s(&v.backs[g]))));
        e += 0.5 * dd(kap, kq) * hs(&k1);
    }
    (e, res, kap)
}

fn grid(n: usize) -> Vec<f64> { (0..n).map(|j| -std::f64::consts::PI + (j as f64 + 0.5) * 2.0 * std::f64::consts::PI / n as f64).collect() }

fn zone_mean(field: usize, plants: u32, q: [f64; 3], n: usize) -> f64 {
    let g = grid(n);
    let mut s = 0.0;
    for &x in &g { for &y in &g { for &z in &g { s += e2sel(field, plants, q, [x, y, z], false).0; } } }
    s / (n * n * n) as f64
}

fn diag() {
    // at a few k: K1 at q = 0 against the derivative of kappa along axis 0, and K2 at q = 0 against its second derivative
    let kap = |k: [f64; 3]| herm(&tr_s(&vertices5f(FORM, 1, 0, LAM, [0.0; 3], k).w0k))[0][0].re;
    for k in [[0.7, -0.4, 1.1], [2.0, 0.3, -1.5], [-0.2, 0.9, 0.5]] {
        let v = vertices5f(FORM, 1, 0, LAM, [0.0; 3], k);
        let k1 = half(&add(&tr_s(&v.outs[0]), &adj(&tr_s(&v.backs[0]))));
        let k2 = herm(&tr_s(&v.v2));
        let h = 1e-4;
        let d1 = (kap([k[0] + h, k[1], k[2]]) - kap([k[0] - h, k[1], k[2]])) / (2.0 * h);
        let d2 = (kap([k[0] + h, k[1], k[2]]) + kap([k[0] - h, k[1], k[2]]) - 2.0 * kap(k)) / (h * h);
        println!("diag k {:?}: K1(q=0) = [[{:.6e}{:+.6e}i, {:.3e}], [{:.3e}, {:.6e}{:+.6e}i]]; dkappa {:.6e}; K2(q=0) diag {:.6e} {:.6e}, off {:.3e}; d2kappa {:.6e}",
            k, k1[0][0].re, k1[0][0].im, (k1[0][1].re.abs() + k1[0][1].im.abs()), (k1[1][0].re.abs() + k1[1][0].im.abs()), k1[1][1].re, k1[1][1].im, d1, k2[0][0].re, k2[1][1].re, (k2[0][1].re.abs() + k2[0][1].im.abs()), d2);
    }
}

/// G-WARD, pointwise: at q = 0 the selectrons' vertices are the frame's derivatives, K1 = -d_a kappa 1 and K2 = d_a^2 kappa 1
/// (the spin trace carries the word's Ward identity, `PartnerGauge.spinTrace_phase`); a central difference with step 1e-4
/// has error below 1e-6 here. With these the q -> 0 integrand is f' kappa'' + f'' kappa'^2 = (arccos(kappa/2))'', whose zone
/// integral is zero (G-MASSLESS).
fn ward(plants: u32) -> f64 {
    let mut worst = 0.0f64;
    let mut seed: u64 = 0xA11D_2026;
    let mut draw = || { seed ^= seed << 13; seed ^= seed >> 7; seed ^= seed << 17; -std::f64::consts::PI + 2.0 * std::f64::consts::PI * ((seed >> 11) as f64 / 9007199254740992.0) };
    for _ in 0..200 {
        let k = [draw(), draw(), draw()];
        for a in 0..3 {
            let kap = |kk: [f64; 3]| herm(&tr_s(&vertices5f(FORM, a + 1, plants, LAM, [0.0; 3], kk).w0k))[0][0].re;
            let v = vertices5f(FORM, a + 1, plants, LAM, [0.0; 3], k);
            let k1 = half(&add(&tr_s(&v.outs[0]), &adj(&tr_s(&v.backs[0]))));
            let k2 = herm(&tr_s(&v.v2));
            let h = 1e-4;
            let mut kp = k; kp[a] += h; let mut km = k; km[a] -= h;
            let d1 = (kap(kp) - kap(km)) / (2.0 * h);
            let d2 = (kap(kp) + kap(km) - 2.0 * kap(k)) / (h * h);
            let r = (k1[0][0].re + d1).abs().max((k1[1][1].re + d1).abs()).max(k1[0][1].re.abs() + k1[0][1].im.abs())
                .max((k2[0][0].re - d2).abs()).max((k2[1][1].re - d2).abs()).max(k2[0][1].re.abs() + k2[0][1].im.abs());
            worst = worst.max(r);
        }
    }
    worst
}

fn main() {
    if std::env::args().nth(1).as_deref() == Some("diag") { diag(); return; }
    if std::env::args().nth(1).as_deref() == Some("ward") {
        let w = ward(0);
        let wp = ward(PLANT_PW2);
        println!("G-WARD (pointwise, 200 points x 3 axes): worst {w:.3e} against 1e-6: {}; P-WARD (mass undressed): worst {wp:.3e}: convicts {}", if w <= 1e-6 { "GREEN" } else { "RED" }, wp > 1e-6);
        return;
    }
    let n: usize = std::env::args().nth(1).and_then(|s| s.parse().ok()).unwrap_or(16);
    println!("partner_link: form F3, lambda = 1, zone grid N = {n} (shifted half a step)");
    // G-K0
    let mut worst = 0.0f64;
    let mut worst_p = 0.0f64;
    let mut worst_c = 0.0f64;
    let mut seed: u64 = 0x5EED_2026;
    let mut draw = || { seed ^= seed << 13; seed ^= seed >> 7; seed ^= seed << 17; -std::f64::consts::PI + 2.0 * std::f64::consts::PI * ((seed >> 11) as f64 / 9007199254740992.0) };
    let pts: Vec<[f64; 3]> = (0..500).map(|_| [draw(), draw(), draw()]).collect();
    for k in &pts {
        let (_, r, kap) = e2sel(1, 0, [0.1, 0.0, 0.0], *k, false);
        let v = vertices5f(FORM, 1, 0, LAM, [0.1, 0.0, 0.0], *k);
        let s = 0.5 * (v.uk.m[0][0].re + v.uk.m[1][1].re);
        worst = worst.max(r);
        worst_c = worst_c.max((kap - 2.0 * s * v.mk.cos()).abs());
        let (_, rp, _) = e2sel(1, 0, [0.1, 0.0, 0.0], *k, true);
        worst_p = worst_p.max(rp);
    }
    println!("G-K0: K0 = kappa 1 at 500 points, worst residual {worst:.3e}; kappa = 2 s cos K_b worst {worst_c:.3e}; {}", if worst <= 1e-13 && worst_c <= 1e-13 { "GREEN" } else { "RED" });
    println!("  P-K0 (Hermitian part dropped): worst residual {worst_p:.3e}; convicts {}", worst_p > 1e-13);
    // G-CHARGE: field 0 at q = 0: W0^dagger OUT_0 = -i c 1
    let mut cs = vec![];
    let mut worst_id = 0.0f64;
    for k in pts.iter().take(100) {
        let v = vertices5f(FORM, 0, 0, LAM, [0.0, 0.0, 0.0], *k);
        let mut w0d = M4::ZERO;
        for i in 0..4 { for j in 0..4 { w0d.m[i][j] = C::new(v.w0k.m[j][i].re, -v.w0k.m[j][i].im); } }
        let p = w0d.mul4(&v.outs[0]);
        let c = -p.m[0][0].im; // p = -i c 1
        for i in 0..4 { for j in 0..4 {
            let want = if i == j { C::new(0.0, -c) } else { C::new(0.0, 0.0) };
            worst_id = worst_id.max((p.m[i][j].re - want.re).abs() + (p.m[i][j].im - want.im).abs());
        } }
        cs.push(c);
    }
    let (cmin, cmax) = cs.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(a, b), &c| (a.min(c), b.max(c)));
    println!("G-CHARGE: W0^dagger OUT_0 = -i c 1 at 100 points, worst {worst_id:.3e}; c in [{cmin:.15}, {cmax:.15}]; {}", if worst_id <= 1e-12 && (cmax - cmin) <= 1e-12 { "GREEN" } else { "RED" });
    // G-MASSLESS: uniform link, zone mean
    let m0 = zone_mean(1, 0, [0.0, 0.0, 0.0], n);
    let mt = zone_mean(2, 0, [0.1, 0.0, 0.0], n);
    println!("G-MASSLESS: uniform link A_0, zone mean {m0:.6e} (against a transverse link's at q = 0.1, {mt:.6e})");
    // G-WARD
    for &(name, plants) in &[("staked", 0u32), ("P-WARD (mass undressed)", PLANT_PW2)] {
        let ls: Vec<f64> = [0.2, 0.1, 0.05].iter().map(|&q| zone_mean(1, plants, [q, 0.0, 0.0], n) - zone_mean(1, plants, [0.0, 0.0, 0.0], n)).collect();
        let ts: Vec<f64> = [0.2, 0.1, 0.05].iter().map(|&q| zone_mean(2, plants, [q, 0.0, 0.0], n) - zone_mean(2, plants, [0.0, 0.0, 0.0], n)).collect();
        println!("G-WARD {name}: longitudinal {:.6e} {:.6e} {:.6e} (ratios {:.2}, {:.2}); transverse {:.6e} {:.6e} {:.6e} (ratios {:.2}, {:.2})",
            ls[0], ls[1], ls[2], ls[0] / ls[1], ls[1] / ls[2], ts[0], ts[1], ts[2], ts[0] / ts[1], ts[1] / ts[2]);
    }
    println!("DONE");
}

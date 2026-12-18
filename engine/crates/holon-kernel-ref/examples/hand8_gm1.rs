//! HAND-8's G-M1 (`conformance/unify/HAND8_STAKE.md` section 3): the bit referee's link vertices `m1_a`, `m2_a` on F3 and F5
//! (`holon_kernel_ref::mass8`) against the hops on a lattice, built independently of the referee's closed forms.
//!
//! The lattice unit is the `tw = 1` hop. For each pair `(p, l)` (lattice momenta `2 pi n / 64`, the LCG at seed `0x4838_2026`
//! drawing the integers; 100 pairs with `l` along `a`, 100 across it, `l_a = 0`) the referee builds, on the chain of plane waves
//! `p + n l`, `n = -2 .. 2`, the operator `Gamma^A` with the link `A(x) = a e^{i l.x} + b e^{-i l.x}` on axis `a`:
//! - each hop `s` on axis `a` is the shift by `tw_s` cells with one phase `e^{i tw_s A}` at its midpoint (HAND-5's convention);
//!   `g_s(T^A) = -ln((2 + cos(tw_s T^A)) / 3)` is taken by its Fourier series
//!   `ln 3 - ln((2 + sqrt 3) / 2) - 2 sum_{n >= 1} (-1)^(n+1) (r^n / n) cos(n y)`, `r = 2 - sqrt 3`, `n <= 40`, with
//!   `cos(n y)` the mean of `n` dressed hops forward and `n` back. Along `a` this is applied on a ring of 64 cells to the plane
//!   wave and projected; across `a` the link is constant along each line, so the hop is `g_s(p_a - A)` and the chain's
//!   entries are its Fourier coefficients in the transverse phase (64 samples).
//! - the hops on the other axes are diagonal, `g_s` at the chain's momentum;
//! - F5 is `Gamma^A`; F3 is `1 - exp(-Gamma^A)` on the 5 by 5 chain, by scaling and squaring a Taylor series.
//! `m1_a` is `d/da <p + l| . |p>` and `m2_a` the coefficient of `a b` in `<p| . |p>`, from the symmetric pairs at
//! `eps = 1e-2, 5e-3, 2.5e-3` with two Richardson stages. Bars (stake section 3): `m1_a` within `1e-8 (1 + |m1_a|)` (F5),
//! `1e-7 (1 + |m1_a|)` (F3); `m2_a` within `5e-8 (1 + |m2_a|)` (F5), `3e-6 (1 + |m2_a|)` (F3).
//!
//!   hand8_gm1 [--plant-pm1 | --plant-pm2 | --plant-pm3]
use holon_kernel_ref::mass8::{Mass8, FORM_F3, FORM_F5};
use holon_unify::lorentz::C;
use std::f64::consts::PI;

const L: usize = 64;
const NCH: usize = 5; // chain n = -2 .. 2

struct Lcg(u64);
impl Lcg {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        self.0 >> 11
    }
    fn int(&mut self, n: u64) -> i64 { (self.next() % n) as i64 }
}

fn cx(re: f64, im: f64) -> C { C::new(re, im) }
fn cexp_i(t: C) -> C {
    // e^{i t} for complex t
    let e = (-t.im).exp();
    cx(e * t.re.cos(), e * t.re.sin())
}
fn cln(z: C) -> C { cx((z.re * z.re + z.im * z.im).sqrt().ln(), z.im.atan2(z.re)) }
fn ccos(z: C) -> C { (cexp_i(z) + cexp_i(cx(-z.re, -z.im))) * cx(0.5, 0.0) }

/// The Fourier coefficients of `g(y) = -ln((2 + cos y) / 3)`: `g = g0 + sum_n gn cos(n y)`.
fn g_coeffs() -> (f64, Vec<f64>) {
    let r = 2.0 - 3f64.sqrt();
    let g0 = 3f64.ln() - ((2.0 + 3f64.sqrt()) / 2.0).ln();
    let gn: Vec<f64> = (1..=40).map(|n| { let s = if n % 2 == 1 { 1.0 } else { -1.0 }; -2.0 * s * r.powi(n) / n as f64 }).collect();
    (g0, gn)
}

fn hops() -> Vec<(usize, f64)> { holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, 2.0 * s.alpha)).collect() }

fn g_real(tw: f64, x: f64) -> f64 { -((2.0 + (tw * x).cos()) / 3.0).ln() }

/// Along `a`: `<p_a + n' l| g(T^A) |p_a + n l>` on the ring, for one hop of `tw` cells, link amplitudes `a`, `b` at momentum `l`.
fn ring_entry(tw: usize, pa: f64, l: f64, a: C, b: C, n_in: i64, n_out: i64, co: &(f64, Vec<f64>)) -> C {
    let phase_at = |x2: f64| -> C {
        // e^{i tw A(x_mid)}, x2 the midpoint
        let ax = a * cexp_i(cx(l * x2, 0.0)) + b * cexp_i(cx(-l * x2, 0.0));
        cexp_i(ax * cx(tw as f64, 0.0))
    };
    let back_at = |x2: f64| -> C {
        let ax = a * cexp_i(cx(l * x2, 0.0)) + b * cexp_i(cx(-l * x2, 0.0));
        cexp_i(ax * cx(-(tw as f64), 0.0))
    };
    let pin = pa + n_in as f64 * l;
    let pout = pa + n_out as f64 * l;
    let psi0: Vec<C> = (0..L).map(|x| cexp_i(cx(pin * x as f64, 0.0))).collect();
    // forward hop: (T psi)(x) = e^{i tw A(x - tw/2)} psi(x - tw); back: (T- psi)(x) = e^{-i tw A(x + tw/2)} psi(x + tw)
    let fwd = |v: &Vec<C>| -> Vec<C> { (0..L).map(|x| phase_at(x as f64 - tw as f64 / 2.0) * v[(x + L - tw) % L]).collect() };
    let bwd = |v: &Vec<C>| -> Vec<C> { (0..L).map(|x| back_at(x as f64 + tw as f64 / 2.0) * v[(x + tw) % L]).collect() };
    let mut acc: Vec<C> = psi0.iter().map(|&z| z * cx(co.0, 0.0)).collect();
    let (mut f, mut bk) = (psi0.clone(), psi0.clone());
    for (i, &gn) in co.1.iter().enumerate() {
        let _ = i;
        f = fwd(&f);
        bk = bwd(&bk);
        for x in 0..L { acc[x] = acc[x] + (f[x] + bk[x]) * cx(0.5 * gn, 0.0); }
    }
    let mut s = cx(0.0, 0.0);
    for x in 0..L { s = s + cexp_i(cx(-pout * x as f64, 0.0)) * acc[x]; }
    s * cx(1.0 / L as f64, 0.0)
}

/// Across `a` (`l_a = 0`): the hop is `g(p_a - A)` with `A = a e^{i th} + b e^{-i th}` on each line; the entry is the Fourier
/// coefficient at `n_out - n_in`.
fn across_entry(tw: f64, pa: f64, a: C, b: C, dn: i64) -> C {
    let k = 64usize;
    let mut s = cx(0.0, 0.0);
    for j in 0..k {
        let th = 2.0 * PI * j as f64 / k as f64;
        let ax = a * cexp_i(cx(th, 0.0)) + b * cexp_i(cx(-th, 0.0));
        let arg = (cx(pa, 0.0) - ax) * cx(tw, 0.0);
        let g = cx(0.0, 0.0) - cln((cx(2.0, 0.0) + ccos(arg)) * cx(1.0 / 3.0, 0.0));
        s = s + g * cexp_i(cx(-(dn as f64) * th, 0.0));
    }
    s * cx(1.0 / k as f64, 0.0)
}

type Mat = [[C; NCH]; NCH];

fn chain_gamma(axis: usize, p: [f64; 3], l: [f64; 3], along: bool, a: C, b: C, co: &(f64, Vec<f64>)) -> Mat {
    let z = cx(0.0, 0.0);
    let mut m: Mat = [[z; NCH]; NCH];
    for (ax, tw) in hops() {
        for ni in 0..NCH {
            let n_in = ni as i64 - 2;
            let kin = [p[0] + n_in as f64 * l[0], p[1] + n_in as f64 * l[1], p[2] + n_in as f64 * l[2]];
            if ax != axis {
                m[ni][ni] = m[ni][ni] + cx(g_real(tw, kin[ax]), 0.0);
                continue;
            }
            for no in 0..NCH {
                let n_out = no as i64 - 2;
                let e = if along {
                    ring_entry(tw as usize, p[axis], l[axis], a, b, n_in, n_out, co)
                } else {
                    across_entry(tw, p[axis], a, b, n_out - n_in)
                };
                m[no][ni] = m[no][ni] + e;
            }
        }
    }
    m
}

fn mmul(x: &Mat, y: &Mat) -> Mat {
    let z = cx(0.0, 0.0);
    let mut r: Mat = [[z; NCH]; NCH];
    for i in 0..NCH { for j in 0..NCH { let mut s = z; for k in 0..NCH { s = s + x[i][k] * y[k][j]; } r[i][j] = s; } }
    r
}

/// `1 - exp(-G)` by scaling and squaring.
fn one_minus_exp_neg(g: &Mat) -> Mat {
    let z = cx(0.0, 0.0);
    let sq = 8u32;
    let sc = 1.0 / (1u64 << sq) as f64;
    let mut x: Mat = [[z; NCH]; NCH];
    for i in 0..NCH { for j in 0..NCH { x[i][j] = g[i][j] * cx(-sc, 0.0); } }
    let mut e: Mat = [[z; NCH]; NCH];
    for i in 0..NCH { e[i][i] = cx(1.0, 0.0); }
    let mut term = e;
    for n in 1..=20 {
        term = mmul(&term, &x);
        for i in 0..NCH { for j in 0..NCH { term[i][j] = term[i][j] * cx(1.0 / n as f64, 0.0); e[i][j] = e[i][j] + term[i][j]; } }
    }
    for _ in 0..sq { e = mmul(&e, &e); }
    let mut r: Mat = [[z; NCH]; NCH];
    for i in 0..NCH { for j in 0..NCH { r[i][j] = (if i == j { cx(1.0, 0.0) } else { z }) - e[i][j]; } }
    r
}

fn lattice_vertices(form: i32, axis: usize, p: [f64; 3], l: [f64; 3], along: bool, co: &(f64, Vec<f64>)) -> (f64, f64) {
    let op = |a: f64, b: f64| -> Mat {
        let g = chain_gamma(axis, p, l, along, cx(a, 0.0), cx(b, 0.0), co);
        if form == FORM_F3 { one_minus_exp_neg(&g) } else { g }
    };
    let d1 = |e: f64| (op(e, 0.0)[3][2].re - op(-e, 0.0)[3][2].re) / (2.0 * e);
    let d2 = |e: f64| (op(e, e)[2][2].re - op(e, -e)[2][2].re - op(-e, e)[2][2].re + op(-e, -e)[2][2].re) / (4.0 * e * e);
    let rich = |f: &dyn Fn(f64) -> f64| {
        let (x1, x2, x4) = (f(1e-2), f(5e-3), f(2.5e-3));
        let (y1, y2) = ((4.0 * x2 - x1) / 3.0, (4.0 * x4 - x2) / 3.0);
        (16.0 * y2 - y1) / 15.0
    };
    (rich(&d1), rich(&d2))
}

fn sc_platform(x: f64) -> (f64, f64) { (x.sin(), x.cos()) }

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let has = |s: &str| args.iter().any(|x| x == s);
    let (pm1, pm2, pm3) = (has("--plant-pm1"), has("--plant-pm2"), has("--plant-pm3"));
    let co = g_coeffs();
    let hl = hops();
    // mass8 takes the hop list as (axis, alpha), tw = 2 alpha
    let hl8: Vec<(usize, f64)> = hl.iter().map(|&(a, tw)| (a, 0.5 * tw)).collect();
    let mut rng = Lcg(0x4838_2026);
    let mut ok = true;
    for form in [FORM_F5, FORM_F3] {
        let m8 = Mass8 { form, lam: 1.0, plant_pm0: pm1, list: &hl8, sincos: sc_platform };
        let m5 = Mass8 { form: FORM_F5, lam: 1.0, plant_pm0: false, list: &hl8, sincos: sc_platform };
        let (b1, b2) = if form == FORM_F5 { (1e-8, 5e-8) } else { (1e-7, 3e-6) };
        let (mut w1a, mut w2a, mut w1x, mut w2x) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
        for i in 0..200 {
            let along = i < 100;
            let axis = rng.int(3) as usize;
            let p = [0, 1, 2].map(|_| 2.0 * PI * (rng.int(64) - 32) as f64 / L as f64);
            let mut l = [0.0; 3];
            let mut nl = 0i64;
            while nl == 0 || nl == 32 || nl == -32 { nl = rng.int(64) - 32; }
            let dir = if along { axis } else { (axis + 1 + rng.int(2) as usize) % 3 };
            l[dir] = 2.0 * PI * nl as f64 / L as f64;
            let (v1, v2) = lattice_vertices(form, axis, p, l, along, &co);
            let mut r1 = m8.m1(axis, l, p);
            let mut r2 = m8.m2(axis, l, p);
            if pm2 && form == FORM_F5 {
                // P-M2: the linear form's midpoint convention applied to g_s
                r1 = 0.0;
                r2 = 0.0;
                for &(ax, tw) in &hl {
                    if ax != axis { continue; }
                    let c = p[axis] + 0.5 * l[axis];
                    r1 -= tw * (tw * c).sin() / (2.0 + (tw * c).cos());
                    let cs = (tw * p[axis]).cos();
                    r2 += tw * tw * (2.0 * cs + 1.0) / ((2.0 + cs) * (2.0 + cs));
                }
            }
            if pm3 && form == FORM_F3 {
                // P-M3: the pair term dropped from m2^{F3}
                let mut pr = 1.0f64;
                for &(ax, tw) in &hl { pr *= (2.0 + (tw * p[ax]).cos()) / 3.0; }
                r2 = pr * m5.m2(axis, l, p);
            }
            let e1 = (r1 - v1).abs() / (1.0 + v1.abs());
            let e2 = (r2 - v2).abs() / (1.0 + v2.abs());
            if along { w1a = w1a.max(e1); w2a = w2a.max(e2); } else { w1x = w1x.max(e1); w2x = w2x.max(e2); }
        }
        let g = w1a.max(w1x) <= b1 && w2a.max(w2x) <= b2;
        ok &= g;
        println!("G-M1 form {}{}: m1 along {:.3e}, across {:.3e} (bar {:.0e}); m2 along {:.3e}, across {:.3e} (bar {:.0e}): {}",
            if form == FORM_F5 { "F5" } else { "F3" },
            if pm1 { " [P-M1]" } else if pm2 { " [P-M2]" } else if pm3 { " [P-M3]" } else { "" },
            w1a, w1x, b1, w2a, w2x, b2, if g { "green" } else { "RED" });
    }
    std::process::exit(if ok { 0 } else { 1 });
}

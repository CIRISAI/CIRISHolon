//! SPEC_HAND8_MASS amendment 2's check: what the change of `ph1`, `ph2` (series below `1e-3` / `1e-2` to `z^4`, against below
//! `0.1` to `z^10`) does to F3's `m1_a`, `m2_a` over G-Z1's 1,400 modes at every point of the read's stencil (`q = +-h, +-h/2`
//! along each axis, `h = min(|k|_T / 64, 2^-10)`), and the stencil's `z` at mode 476. `m` takes neither function. Prints the
//! largest change, absolute and relative to `1 + |value|`.
use holon_kernel_ref::mass8::{ph1, ph2, Mass8, FORM_F5};
use holon_unify::hand6::{gap_minima_f, Form};
use std::f64::consts::PI;

fn ph1_old(z: f64, ez: f64) -> f64 {
    if z.abs() < 1e-3 { let mut a = 1.0 / 120.0; for c in [1.0 / 24.0, 1.0 / 6.0, 1.0 / 2.0, 1.0] { a = (a * z) + c; } a } else { (ez - 1.0) / z }
}
fn ph2_old(z: f64, ez: f64) -> f64 {
    if z.abs() < 1e-2 { let mut a = 1.0 / 720.0; for c in [1.0 / 120.0, 1.0 / 24.0, 1.0 / 6.0, 1.0 / 2.0] { a = (a * z) + c; } a } else { ((ez - 1.0) - z) / (z * z) }
}

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 { self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); (self.0 >> 11) as f64 / 9007199254740992.0 }
    fn dir(&mut self) -> [f64; 3] { let c = 2.0 * self.u() - 1.0; let p = 2.0 * PI * self.u(); let s = (1.0 - c * c).sqrt(); [s * p.cos(), s * p.sin(), c] }
}
fn wrap(x: f64) -> f64 { (x + PI).rem_euclid(2.0 * PI) - PI }
fn tr(k: [f64; 3]) -> f64 { let w = [wrap(k[0]), wrap(k[1]), wrap(k[2])]; (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]).sqrt() }
fn add(a: [f64; 3], b: [f64; 3], s: f64) -> [f64; 3] { [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]] }
fn sc(x: f64) -> (f64, f64) { holon_kernel_ref::loop1::sincos(x) }

fn modes() -> Vec<[f64; 3]> {
    // hand6_checks' gz1_modes at lam = 1 with the F3 survey's near-closings
    let mut rng = Lcg(0x4836_2026);
    let mut m: Vec<[f64; 3]> = (0..1000).map(|_| [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)]).collect();
    for (i, r) in [0.01, 0.003, 0.001].iter().enumerate() { for _ in 0..(if i < 2 { 67 } else { 66 }) { let d = rng.dir(); m.push([r * d[0], r * d[1], r * d[2]]); } }
    let nc: Vec<[f64; 3]> = gap_minima_f(Form::F3, 1.0, 60, 0.3).into_iter().take(8).map(|g| g.k).collect();
    for i in 0..200 { let c = nc[i % nc.len()]; let d = rng.dir(); let rr = 0.1 * rng.u().cbrt(); m.push(add(c, d, rr)); }
    m
}

fn main() {
    let hl: Vec<(usize, f64)> = holon_kernel_ref::hand1::build_list(0).0.iter().map(|s| (s.axis, s.alpha)).collect();
    let m5 = Mass8 { form: FORM_F5, lam: 1.0, plant_pm0: false, list: &hl, sincos: sc };
    let prod = |p: [f64; 3]| { let mut pr = 1.0f64; for &(a, al) in &hl { let (_, cs) = sc((2.0 * al) * p[a]); pr = pr * ((2.0 + cs) / 3.0); } pr };
    let f3 = |a: usize, l: [f64; 3], p: [f64; 3], new: bool| -> (f64, f64) {
        let (p1, p2): (fn(f64, f64) -> f64, fn(f64, f64) -> f64) = if new { (ph1, ph2) } else { (ph1_old, ph2_old) };
        let pl = add(p, l, 1.0);
        let pp = prod(p);
        let dg = m5.m(pl) - m5.m(p);
        let m1 = (pp * p1(-dg, prod(pl) / pp)) * m5.m1(a, l, p);
        let mut m2 = pp * m5.m2(a, l, p);
        for sg in [1.0f64, -1.0] {
            let qs = [sg * l[0], sg * l[1], sg * l[2]];
            let pq = add(p, qs, 1.0);
            let w = -(pp * p2(-(m5.m(pq) - m5.m(p)), prod(pq) / pp));
            m2 = m2 + (w * (m5.m1(a, [-qs[0], -qs[1], -qs[2]], pq) * m5.m1(a, qs, p)));
        }
        (m1, m2)
    };
    let ms = modes();
    let (mut d1, mut d2, mut r1, mut r2) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let mut calls = 0usize;
    for (n, &k) in ms.iter().enumerate() {
        let h = (tr(k) / 64.0).min(0.0009765625);
        for x in 0..3 {
            for s in [h, -h, 0.5 * h, -0.5 * h] {
                let mut q = [0.0; 3];
                q[x] = s;
                for a in 0..3 {
                    for (l, p) in [(q, k), ([-q[0], -q[1], -q[2]], add(k, q, 1.0))] {
                        let (o1, o2) = f3(a, l, p, false);
                        let (n1, n2) = f3(a, l, p, true);
                        calls += 1;
                        d1 = d1.max((o1 - n1).abs()); d2 = d2.max((o2 - n2).abs());
                        r1 = r1.max((o1 - n1).abs() / (1.0 + n1.abs())); r2 = r2.max((o2 - n2).abs() / (1.0 + n2.abs()));
                    }
                }
                if n == 476 {
                    let mut qq = [0.0; 3];
                    qq[x] = s;
                    let z = -(m5.m(add(k, qq, 1.0)) - m5.m(k));
                    println!("mode 476 stencil axis {x} q {:+.4e}: z = {:+.4e} (|z| {} 1e-3)", s, z, if z.abs() < 1e-3 { "<" } else { ">=" });
                }
            }
        }
    }
    println!("F3 over G-Z1's 1,400 modes, {calls} vertex evaluations on the stencil: largest |change| m1 {:.3e}, m2 {:.3e}; relative to 1 + |value| m1 {:.3e}, m2 {:.3e}; m unchanged (takes neither function)", d1, d2, r1, r2);
}

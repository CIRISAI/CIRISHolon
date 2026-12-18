//! G-BIT's pins for tier PS (SPEC_PARTNER_SPEED section 2; stake b7dc0d4c): the referee `holon_kernel_ref::ps` on raw f64
//! bits, written as JSON for `engine/kernel/ps/ps_gates.mjs` to compare against the kernel byte for byte.
//! Points (v[0..8], hz, hp) at 200 directions with plants 0 and at 20 each under the kernel's plants 0x01..0x20; Sigma at 50
//! (z, p, l); six directions' 24 partials and counts at level 3 on world P; and P-BIT: the 200 plant-0 points again with
//! one ulp on m (the plant the gate must convict). F3 at lambda = 1.
//! usage: ps_pins > pins_ps.json
use holon_kernel_ref::beat2::{Beat2, Trig};
use holon_kernel_ref::ps::{Ps, P_BIT};

struct R(u64);
impl R {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}
fn hx(x: f64) -> String { format!("\"{:016x}\"", x.to_bits()) }
fn arr(v: &[f64]) -> String { format!("[{}]", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(",")) }

fn main() {
    let mut r = R(0x9b17_2026_1215);
    let mut pts: Vec<[f64; 3]> = Vec::new();
    for i in 0..200 {
        // radii from 1e-3 to 3, log-spread, random directions
        let rad = 10f64.powf(-3.0 + 3.477 * (i as f64) / 199.0);
        let ct = 2.0 * r.g() - 1.0;
        let ph = 2.0 * std::f64::consts::PI * r.g();
        let st = (1.0 - ct * ct).sqrt();
        pts.push([rad * st * ph.cos(), rad * st * ph.sin(), rad * ct]);
    }
    let mut out = String::from("{\"tier\":\"PS line E\",\"lam\":1.0,\"form\":3,\n\"points\":[\n");
    let mut first = true;
    let mut emit = |s: String, out: &mut String| { if !first { out.push_str(",\n"); } first = false; out.push_str(&s); };
    for (plants, n) in [(0u32, 200usize), (0x01, 20), (0x02, 20), (0x04, 20), (0x08, 20), (0x10, 20), (0x20, 20)] {
        let ps = Ps::new(1.0, 3, plants);
        for l in pts.iter().take(n) {
            let pt = ps.point(*l);
            let mut v = pt.v.to_vec();
            v.push(pt.hz);
            v.push(pt.hp);
            emit(format!("{{\"plants\":{plants},\"l\":{},\"out\":{}}}", arr(l), arr(&v)), &mut out);
        }
    }
    out.push_str("\n],\n\"sigma\":[\n");
    let ps = Ps::new(1.0, 3, 0);
    for i in 0..50 {
        let z = 0.9 + 0.2 * r.g();
        let p = [0.4 * r.g() - 0.2, 0.4 * r.g() - 0.2, 0.4 * r.g() - 0.2];
        let l = [6.0 * r.g() - 3.0, 6.0 * r.g() - 3.0, 6.0 * r.g() - 3.0];
        let s = ps.sigma(z, p, l);
        let mut v = Vec::new();
        for a in 0..4 { for b in 0..4 { v.push(s.m[a][b].re); v.push(s.m[a][b].im); } }
        out.push_str(&format!("{}{{\"z\":{},\"p\":{},\"l\":{},\"sig\":{}}}", if i > 0 { ",\n" } else { "" }, hx(z), arr(&p), arr(&l), arr(&v)));
    }
    out.push_str("\n],\n\"dirs\":[\n");
    let mut b = Beat2::new(Trig::Kernel);
    assert_eq!(b.world(0, 0, 0), 1);
    assert_eq!(b.level(3), 1);
    let nd = b.ndir();
    for (i, d) in [0usize, nd / 7, (2 * nd) / 7, nd / 2, (5 * nd) / 7, nd - 1].iter().enumerate() {
        let (p, c) = ps.dir(&b, *d);
        out.push_str(&format!("{}{{\"level\":3,\"d\":{d},\"count\":{c},\"part\":{}}}", if i > 0 { ",\n" } else { "" }, arr(&p)));
    }
    out.push_str("\n],\n\"pbit\":[\n");
    let pb = Ps::new(1.0, 3, P_BIT);
    for (i, l) in pts.iter().enumerate() {
        let pt = pb.point(*l);
        let mut v = pt.v.to_vec();
        v.push(pt.hz);
        v.push(pt.hp);
        out.push_str(&format!("{}{{\"l\":{},\"out\":{}}}", if i > 0 { ",\n" } else { "" }, arr(l), arr(&v)));
    }
    out.push_str("\n]}\n");
    print!("{out}");
}

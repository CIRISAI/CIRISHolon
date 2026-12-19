//! H5E-G1(d) (`engine/kernel/SPEC_HAND5_ELECTRON.md` section 7): the bit referee in platform mode against the instrument
//! `holon_unify::hand5e`. `Sigma` within `1e-12 max(1, |value|)` at the sigma pins' points (the first `n`), and each point's
//! `g_j` within `1e-12 (SA / hz + SB_j / (3 hp))` at the point pins' points, at each pinned `lam` and plant the instrument
//! carries (none, PW9A, PW9B, QFROZEN, SWAPB, NOE, LEFTE0, MIRORD, NOEPAIR). Usage: `check_h5e_ref [n_sigma n_point]`.

use holon_kernel_ref::beat2::{scripts, Beat2, Trig};
#[allow(unused_imports)]
use holon_kernel_ref::beat2::scripts as _s;
use holon_kernel_ref::h5e::H5e;
use holon_unify::hand5e::{Elec, PlantE};

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}

fn main() {
    let a: Vec<usize> = std::env::args().skip(1).map(|x| x.parse().unwrap()).collect();
    let (ns, np) = if a.len() == 2 { (a[0], a[1]) } else { (512, 64) };
    let zs = [1.0, 1.0 + 1e-3, 1.0 - 1e-3, 1.0 + 2e-3, 1.0 - 2e-3];
    let mut g = G(0x4835_2030);
    let mut sp = Vec::new();
    for _ in 0..ns {
        let l = [(2.0 * g.g() - 1.0) * 1.3, (2.0 * g.g() - 1.0) * 1.3, (2.0 * g.g() - 1.0) * 1.3];
        let z = zs[((5.0 * g.g()).floor() as usize).min(4)];
        let mut p = [0.0f64; 3];
        if g.g() >= 0.5 {
            let v = 0.02 * (2.0 * g.g() - 1.0);
            let j = ((3.0 * g.g()).floor() as usize).min(2);
            p[j] = v;
        }
        sp.push((z, p, l));
    }
    let b = Beat2::new(Trig::Kernel);
    // amendment 2 section 5: as lane L2's L2G2(b) (SPEC_L2.md section 9), the tolerance comparison is on points drawn inside
    // F; the special points of the point script (section 8) are bit pins only (H5E-G1(a))
    let pts = scripts::point_points(&b, 0x4835_2028, np);
    let mut ok = true;
    let cases: Vec<(f64, i32)> = vec![(0.0, 0), (0.25, 0), (1.0, 0), (1.0, 0x01), (1.0, 0x02), (1.0, 0x04), (1.0, 0x08), (1.0, 0x10), (1.0, 0x20), (1.0, 0x40), (1.0, 0x80)];
    for (lam, pl) in cases {
        let mut h = H5e::new(Trig::Platform);
        assert_eq!(h.set(lam, pl), 1);
        let e = Elec::new(lam, PlantE::from_bits(pl as u32), false);
        let mut ws = 0.0f64;
        for &(z, p, l) in &sp {
            let o = h.sigma(z, p, l).unwrap();
            let s = e.sigma(z, p, l);
            let mut mx = 1.0f64;
            let mut d = 0.0f64;
            for i in 0..4 {
                for j in 0..4 {
                    mx = mx.max(s.m[i][j].norm2().sqrt());
                    let dr = o[8 * i + 2 * j] - s.m[i][j].re;
                    let di = o[8 * i + 2 * j + 1] - s.m[i][j].im;
                    d = d.max((dr * dr + di * di).sqrt());
                }
            }
            ws = ws.max(d / mx);
        }
        let mut wg = 0.0f64;
        let mut wl = [0.0; 3];
        let mut wsig = 0.0f64;
        for &l in &pts {
            let o = h.point(l).unwrap();
            let (ga, gb, _, _) = e.derivative(l, 1.0);
            for j in 0..3 {
                let bar = 1e-12 * (o.sa / o.hz + o.sb[j] / (3.0 * o.hp));
                let x = (o.v[j] - (ga + gb[j])).abs() / bar;
                if x > wg {
                    wg = x;
                    wl = l;
                    // Sigma at the worst point's Z stencil centre, referee against instrument
                    let s0 = e.sigma(1.0, [0.0; 3], l);
                    let o0 = h.sigma(1.0, [0.0; 3], l).unwrap();
                    let mut mx = 1.0f64;
                    let mut d = 0.0f64;
                    for i in 0..4 {
                        for k in 0..4 {
                            mx = mx.max(s0.m[i][k].norm2().sqrt());
                            d = d.max(((o0[8 * i + 2 * k] - s0.m[i][k].re).powi(2) + (o0[8 * i + 2 * k + 1] - s0.m[i][k].im).powi(2)).sqrt());
                        }
                    }
                    wsig = d / mx;
                }
            }
        }
        let pass = ws <= 1e-12 && wg <= 1.0;
        println!("  worst g point l=({:e},{:e},{:e}); Sigma there (Z=1, p=0) referee vs instrument {:.3e} of max(1,|v|)", wl[0], wl[1], wl[2], wsig);
        ok &= pass;
        println!("H5E-G1(d) lam={} plants=0x{:02x}: Sigma worst {:.3e} of max(1,|v|) (bar 1e-12) at {} points; g worst {:.3e} of its scaled bar at {} points: {}",
            lam, pl, ws, sp.len(), wg, pts.len(), if pass { "PASS" } else { "FAIL" });
    }
    println!("H5E-G1(d) {}", if ok { "PASS" } else { "FAIL" });
}

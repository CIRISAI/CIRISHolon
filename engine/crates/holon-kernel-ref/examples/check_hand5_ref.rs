//! SPEC_HAND5 section 5, the mathematics check: the bit referee `holon_kernel_ref::hand5` against the semantic referee
//! `holon_unify::hand5::pol_integrand_f`, 4,096 points for each field and each `lam` in {0, 0.3, 1} (49,152), `q` cycling
//! through {0.4, 0.05, 0.00625} e_a, `k` uniform on [-pi, pi]^3 by L1's LCG (seed 0x4835_2026); bar `1e-10 (1 + |value|)`.
//! Then the plants P-W2, P-W3, P-W5 against the semantic referee with the same plant (P-W8 is defined only on the
//! factored form; it is checked against the semantic factored form too).
use holon_kernel_ref::hand5::*;
use holon_unify::hand5::{pol_integrand_f, Carrier, Plant5};
use holon_unify::lorentz3::FieldL;
use std::f64::consts::PI;

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}

fn field_l(f: usize) -> FieldL {
    if f == 0 { FieldL::Phi } else { FieldL::A(f - 1) }
}

fn main() {
    let mut rng = G(0x4835_2026);
    let lams = [0.0, 0.3, 1.0];
    let qm = [0.4, 0.05, 0.00625];
    let (mut worst, mut over, mut n) = (0.0f64, 0usize, 0usize);
    let mut where_w = String::new();
    for field in 0..4 {
        for &lam in &lams {
            let c = Carrier::new(lam, Plant5::default(), false, false);
            for i in 0..4096 {
                let k = [-PI + 2.0 * PI * rng.g(), -PI + 2.0 * PI * rng.g(), -PI + 2.0 * PI * rng.g()];
                let mut q = [0.0; 3];
                q[i % 3] = qm[(i / 3) % 3];
                let a = pol_integrand5(field, 0, lam, q, k);
                let b = pol_integrand_f(&c, field_l(field), q, k);
                let tol = 1e-10 * (1.0 + b[0].abs().max(b[1].abs()));
                let d = (a[0] - b[0]).abs().max((a[1] - b[1]).abs());
                let rel = d / (1.0 + b[0].abs().max(b[1].abs()));
                if rel > worst {
                    worst = rel;
                    where_w = format!("field {field} lam {lam} q {q:?} k {k:?}");
                }
                if d > tol {
                    over += 1;
                }
                n += 1;
            }
        }
    }
    println!("check: {n} points, {over} over 1e-10 (1 + |value|), largest relative difference {worst:.3e} ({where_w})");
    // the plants
    let plants = [(PLANT_PW2, Plant5 { undressed_mass: true, ..Default::default() }, "P-W2"),
                  (PLANT_PW3, Plant5 { no_e_pair: true, ..Default::default() }, "P-W3"),
                  (PLANT_PW5, Plant5 { mass_offset: true, ..Default::default() }, "P-W5"),
                  (PLANT_PW8, Plant5 { mirror_scalar_adjoint: true, ..Default::default() }, "P-W8")];
    let mut prng = G(0x4835_2028);
    let mut all_ok = over == 0;
    for (bit, pl, name) in plants {
        let (mut w, mut moved) = (0.0f64, 0.0f64);
        for field in 0..4 {
            for &lam in &[0.3, 1.0] {
                let c = Carrier::new(lam, pl, false, false);
                for i in 0..120 {
                    let k = [-PI + 2.0 * PI * prng.g(), -PI + 2.0 * PI * prng.g(), -PI + 2.0 * PI * prng.g()];
                    let mut q = [0.0; 3];
                    q[i % 3] = qm[(i / 3) % 3];
                    let a = pol_integrand5(field, bit, lam, q, k);
                    let b = pol_integrand_f(&c, field_l(field), q, k);
                    let a0 = pol_integrand5(field, 0, lam, q, k);
                    w = w.max((a[0] - b[0]).abs().max((a[1] - b[1]).abs()) / (1.0 + b[0].abs().max(b[1].abs())));
                    moved = moved.max((a[0] - a0[0]).abs().max((a[1] - a0[1]).abs()));
                }
            }
        }
        println!("{name}: against the semantic referee with the plant {w:.3e}; largest move off the unplanted {moved:.3e}");
        all_ok &= w <= 1e-10 && moved > 0.0;
    }
    println!("{}", if all_ok { "PASS" } else { "FAIL" });
}

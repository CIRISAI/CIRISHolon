//! The referee's dump for tier PL (PARTNER-READ-1, amendment 1 item 4): raw f64 hex of the integrand's four parts and
//! `sin Phi` at the 64 Gauss-Legendre nodes of the root box and at 1000 xorshift points (seed `0x9E3779B97F4A7C15`),
//! at `lambda = 0` and `1`, and the quadrature's totals, boxes and capped boxes at the four tolerances, `lambda = 0`
//! and `1`. With `--plant P-BIT` the referee's `K_b` moves by one ulp.
//! usage: cargo run --release -p holon-kernel-ref --example partner_loop_ref [-- --plant P-BIT]
use holon_kernel_ref::partner_loop::*;

fn hx(x: f64) -> String { format!("{:016x}", x.to_bits()) }

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut o = Opts::staked();
    if args.iter().any(|a| a == "P-BIT") { o.kb_ulp = true; }
    println!("PL referee dump; plant {}", if o.kb_ulp { "P-BIT" } else { "none" });
    let mut pts: Vec<[f64; 3]> = vec![];
    let h = 2.0 * PI;
    let hh = 0.5 * h;
    for i in 0..4 { for j in 0..4 { for k in 0..4 {
        pts.push([-PI + hh * (1.0 + GL_T[i]), -PI + hh * (1.0 + GL_T[j]), -PI + hh * (1.0 + GL_T[k])]);
    } } }
    let mut seed: u64 = 0x9E3779B97F4A7C15;
    for _ in 0..1000 { pts.push(draw_point(&mut seed)); }
    for &lam in &[0.0f64, 1.0] {
        for p in &pts {
            let (f, sp) = integrand(*p, lam, &o);
            println!("P {} {} {} {} | {} {} {} {} {}", hx(lam), hx(p[0]), hx(p[1]), hx(p[2]), hx(f[0]), hx(f[1]), hx(f[2]), hx(f[3]), hx(sp));
        }
    }
    for &lam in &[0.0f64, 1.0] {
        for &tol in &[1e-4f64, 2e-5, 5e-6, 1e-6] {
            let q = quad(lam, tol, &o);
            println!("Q {} {} | {} {} {} {} | {} {}", hx(lam), hx(tol), hx(q.v[0]), hx(q.v[1]), hx(q.v[2]), hx(q.v[3]), q.boxes, q.capped);
        }
    }
    println!("DONE");
}

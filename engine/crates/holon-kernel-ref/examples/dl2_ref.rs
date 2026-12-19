//! SPEC_S1X amendment 8, amendment 6: lane W2's referee side (`walkw_dl2::D2`, kernel mode, or platform mode with `--platform`) and
//! the tail's first-order equation in Rust (G-ARITH's second side), on crate 4's `x_dl2` rates.
//! usage: dl2_ref cell <dir> <prefix> <p> <kappa> <read 0|1> <n,n,n built> <l,l,l labels> [--platform] [--start h0 .. h17]
//!        dl2_ref tail <width> <row> <line> <variant> <s> <p> <kappa> <n_M> <h> <z_end> <yER0> <yER1> <yER2> <yRE0> <yRE1> <yRE2> [nocomm|flip]
//!        dl2_ref exp0
//! The tables are wframes' dlcell/dlode files: m (u64), decays (f64), OM_P, SV, H, OM_PERP. Values in and out as f64 bits (hex).
use holon_kernel_ref::two_sector::Mode;
use holon_kernel_ref::walkw_dl2::D2;
use walkw_frozen::x_dl2;

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
fn ux(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).unwrap())
}
fn load(d: &mut D2, path: &str) {
    let b = std::fs::read(path).unwrap();
    let m = u64::from_le_bytes(b[0..8].try_into().unwrap()) as usize;
    let rd = |i: usize| f64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
    d.decays = rd(1);
    let arr = |q: usize| (0..m).map(|i| rd(2 + q * m + i)).collect::<Vec<f64>>();
    d.om = arr(0);
    d.sv = arr(1);
    d.h = arr(2);
    d.omq = arr(3);
}
fn list(s: &str) -> Vec<f64> {
    s.split(',').map(|x| x.parse().unwrap()).collect()
}

/// The tail: classical fourth-order Runge-Kutta in `z` on `(n, D)`, `n' = (L_E + L_R) n`, `D' = (L_E + L_R) D + (1/z) [L_R, L_E] n`.
fn tail(w: x_dl2::Width, row: x_dl2::Row, line: x_dl2::Line, v: x_dl2::Var, s: f64, p: f64, kappa: f64, z0: f64, z_end: f64, h: f64, st: [f64; 6], comm: f64) -> [f64; 6] {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let vv = [s2, -s2, c2];
    let ww = [0.5 * s2, -0.5 * s2, c2];
    let (zon1, zonj) = x_dl2::switch_ons(w, row, line, v);
    let f = |z: f64, y: &[f64; 6]| -> [f64; 6] {
        let (rp, rq) = x_dl2::rates_on(w, row, v, z, s, false, zon1, zonj);
        let le = |u: [f64; 3]| [-rp * u[0], -rq * u[1], -0.5 * (rp + rq) * u[2]];
        let lr = |u: [f64; 3]| {
            let d = ww[0] * u[0] + ww[1] * u[1] + ww[2] * u[2];
            [-kappa * d * vv[0], -kappa * d * vv[1], -kappa * d * vv[2]]
        };
        let n = [y[0], y[1], y[2]];
        let dd = [y[3], y[4], y[5]];
        let (a, b) = (le(n), lr(n));
        let (c, e) = (le(dd), lr(dd));
        let (lrle, lelr) = (lr(a), le(b));
        let mut o = [0.0; 6];
        for j in 0..3 {
            o[j] = a[j] + b[j];
            o[3 + j] = c[j] + e[j] + comm * ((lrle[j] - lelr[j]) / z);
        }
        o
    };
    let nst = ((z_end - z0) / h).round() as u64;
    let mut y = st;
    for i in 0..nst {
        let z = z0 + (i as f64) * h;
        let k1 = f(z, &y);
        let mut t = [0.0; 6];
        for j in 0..6 {
            t[j] = y[j] + 0.5 * h * k1[j];
        }
        let k2 = f(z + 0.5 * h, &t);
        for j in 0..6 {
            t[j] = y[j] + 0.5 * h * k2[j];
        }
        let k3 = f(z + 0.5 * h, &t);
        for j in 0..6 {
            t[j] = y[j] + h * k3[j];
        }
        let k4 = f(z + h, &t);
        for j in 0..6 {
            y[j] = y[j] + (h / 6.0) * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
    }
    y
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "cell" => {
            let mode = if a.iter().any(|x| x == "--platform") { Mode::Platform } else { Mode::Kernel };
            let (p, kappa): (f64, f64) = (a[4].parse().unwrap(), a[5].parse().unwrap());
            let read = a[6] == "1";
            let (built, labels) = (list(&a[7]), list(&a[8]));
            let starts: Option<Vec<f64>> = a.iter().position(|x| x == "--start").map(|i| a[i + 1..i + 19].iter().map(|s| ux(s)).collect());
            let mut nets = vec![];
            let mut ends = vec![];
            for (q, n) in built.iter().enumerate() {
                let mut d = D2::new(mode);
                load(&mut d, &format!("{}/{}_t{}.bin", a[2], a[3], n));
                if let Some(s) = &starts {
                    d.start = [[s[6 * q], s[6 * q + 1], s[6 * q + 2]], [s[6 * q + 3], s[6 * q + 4], s[6 * q + 5]]];
                }
                nets.push(d.net(p, kappa, read));
                ends.push(d.out);
            }
            let (ra, _, rerr, rorder) = walkw_frozen::x_heat::rich_on_pub(&[labels[0], labels[1], labels[2]], [nets[0], nets[1], nets[2]]);
            let e: Vec<String> = ends.iter().map(|o| format!("[{}]", o.iter().flat_map(|y| y.iter().map(|x| format!("\"{}\"", hx(*x)))).collect::<Vec<_>>().join(","))).collect();
            // A cell whose three nets are exactly zero (the read off: the spine's no-change case) has no Richardson error or order
            // (0/0); they print as null, never as NaN.
            let num = |x: f64| if x.is_finite() { format!("{:e}", x) } else { "null".to_string() };
            println!(
                "{{\"nets\":[{}],\"ends\":[{}],\"a\":\"{}\",\"err\":{},\"order\":{}}}",
                nets.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","),
                e.join(","),
                hx(ra),
                num(rerr),
                num(rorder)
            );
        }
        "tail" => {
            let w = x_dl2::width_named(&a[2]);
            let (row, line, v) = (x_dl2::row_named(&a[3]), x_dl2::line_named(&a[4]), x_dl2::Var::named(&a[5]));
            let s: f64 = a[6].parse().unwrap();
            let (p, kappa, nm, h, z_end): (f64, f64, f64, f64, f64) = (a[7].parse().unwrap(), a[8].parse().unwrap(), a[9].parse().unwrap(), a[10].parse().unwrap(), a[11].parse().unwrap());
            let yl: Vec<f64> = a[12..15].iter().map(|s| ux(s)).collect();
            let yr: Vec<f64> = a[15..18].iter().map(|s| ux(s)).collect();
            let comm = match a.get(18).map(|s| s.as_str()) {
                Some("nocomm") => 0.0,
                Some("flip") => -1.0,
                _ => 1.0,
            };
            let eqv = [0.5, 0.5, 0.0];
            let mut st = [0.0; 6];
            for j in 0..3 {
                st[j] = 0.5 * (yl[j] + yr[j]) - eqv[j];
                st[3 + j] = nm * (yl[j] - yr[j]);
            }
            let y = tail(w, row, line, v, s, p, kappa, 60.0, z_end, h, st, comm);
            println!("{{\"n\":[\"{}\",\"{}\",\"{}\"],\"D\":[\"{}\",\"{}\",\"{}\"],\"f\":\"{}\",\"f0\":\"{}\"}}", hx(y[0]), hx(y[1]), hx(y[2]), hx(y[3]), hx(y[4]), hx(y[5]), hx(y[3] + y[4]), hx(st[3] + st[4]));
        }
        "exp0" => {
            println!("{{\"kernel_m0\":\"{}\",\"kernel_p0\":\"{}\",\"platform_m0\":\"{}\",\"platform_p0\":\"{}\"}}", hx(holon_kernel_ref::atom4::exp_k(-0.0)), hx(holon_kernel_ref::atom4::exp_k(0.0)), hx((-0.0f64).exp()), hx(0.0f64.exp()));
        }
        m => panic!("unknown mode {}", m),
    }
}

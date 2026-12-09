//! DRIFT-2, the first-order ramp law's remainder (A12 against the exact product, G-RAMP1's quantity), read off the staked points: the
//! residual `|sqrt(R(tau; eps)) - eps |A| |F(tau)||` per `eps^2`, against `eps` over more than a decade and against `tau`, with its order
//! `p` between neighbouring strengths, beside G-RAMP1's `M2 / 2` and, at `tau = 1` (one beat, the sudden overlap), A11's coefficient
//! `|A| v_a^2` (the first-order correction `-eps v_a^2` relative, at long wave). A planted first-order law with a 2 % error is printed
//! beside it: its residual is first order in `eps`. Reads nothing staked; the strengths and patterns are off the ladder
//! `0.0125, 0.025, 0.05` and off the held set.
use holon_closure::drift2::ramp::*;

fn main() {
    let pats: [[f64; 3]; 3] = [[0.31, 0.12, -0.22], [0.9, -0.5, 0.3], [0.05, 0.03, -0.02]];
    let epss = [0.001, 0.002, 0.004, 0.008, 0.016, 0.032];
    for k in pats {
        for a in 0..2 {
            let om = gap_of(k);
            let aa = a_abs(k, a);
            let kn2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2];
            let va2 = k[a] * k[a] / kn2;
            println!("k ({:.3},{:.3},{:.3}) axis {} |k| {:.4} Omega {:.5} |A| {:.6} v_a^2 {:.4} A11 tau=1 coefficient |A| v_a^2 {:.6}", k[0], k[1], k[2], a + 1, kn2.sqrt(), om, aa, va2, aa * va2);
            for tau in [1.0f64, 2.0, 4.0, 9.0, 16.0, 24.0] {
                let fa = f_abs(Shape::Lin, tau, om);
                let mut line = format!("  tau {:>2} |F| {:.5}:", tau, fa);
                let mut prev: Option<(f64, f64)> = None;
                for &eps in &epss {
                    let r = ramp_r(k, a, Shape::Lin, tau, eps).sqrt();
                    let f = eps * aa * fa;
                    let res = (r - f).abs();
                    let resp = (r - 1.02 * f).abs();
                    let m2 = m2_bound(k, a, eps);
                    line += &format!(" | eps {:.3}: res/eps^2 {:.5} (M2/2 {:.4})", eps, res / (eps * eps), m2 / 2.0);
                    if let Some((p, pp)) = prev {
                        line += &format!(" p {:.3} plant p {:.3}", (res / p).log2(), (resp / pp).log2());
                    }
                    prev = Some((res, resp));
                }
                println!("{line}");
            }
        }
    }
}

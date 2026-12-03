//! LORENTZ-1Q's window rule (`conformance/unify/LORENTZ1Q_STAKE.md` section 1). No integral is made here.
//! `lorentz1q WIN [log:<L>] [pow:<P>] [syn] [alt:<file>]`: reads lines `mu value` or `mu a b` (value `a - b`) on stdin, five regulators
//! or more in a halving sequence; `syn` ignores stdin and uses the stake's clean curve on its ten regulators. `log:<L>` adds
//! `L ln mu` and `pow:<P>` adds `P / mu` to every value (the plants). `alt:<file>` holds the same lines at the other setting (S1);
//! its last four regulators give `x(S1)` and the whole floor `N` is printed. Without it the settings term is printed as absent.

fn solve4(mut m: [[f64; 4]; 4], mut b: [f64; 4]) -> [f64; 4] {
    for i in 0..4 {
        let mut piv = i;
        for r in i + 1..4 {
            if m[r][i].abs() > m[piv][i].abs() {
                piv = r;
            }
        }
        m.swap(i, piv);
        b.swap(i, piv);
        for r in i + 1..4 {
            let f = m[r][i] / m[i][i];
            for c in i..4 {
                m[r][c] -= f * m[i][c];
            }
            b[r] -= f * b[i];
        }
    }
    let mut x = [0.0; 4];
    for i in (0..4).rev() {
        let mut s = b[i];
        for c in i + 1..4 {
            s -= m[i][c] * x[c];
        }
        x[i] = s / m[i][i];
    }
    x
}

/// The intercept of `{1, mu, mu ln mu, mu^2}` solved exactly on four points.
fn intercept(mu: &[f64], y: &[f64]) -> f64 {
    let mut m = [[0.0; 4]; 4];
    let mut b = [0.0; 4];
    for i in 0..4 {
        m[i] = [1.0, mu[i], mu[i] * mu[i].ln(), mu[i] * mu[i]];
        b[i] = y[i];
    }
    solve4(m, b)[0]
}

/// The `ln mu` coefficient of `{1, ln mu, mu, mu ln mu}` solved exactly on four points.
fn log_coeff(mu: &[f64], y: &[f64]) -> f64 {
    let mut m = [[0.0; 4]; 4];
    let mut b = [0.0; 4];
    for i in 0..4 {
        m[i] = [1.0, mu[i].ln(), mu[i], mu[i] * mu[i].ln()];
        b[i] = y[i];
    }
    solve4(m, b)[1]
}

const L_BAR: f64 = 1e-4;
const X_BAR: f64 = 1e-3;
/// The smallest logarithm the rule resolves on curves with `|c_4|, |c_5| <= 5` (stake section 1).
const L_RES: f64 = 3e-4;

fn read_pts(t: &str) -> Vec<(f64, f64)> {
    let mut pts = Vec::new();
    for l in t.lines() {
        let v: Vec<f64> = l.split_whitespace().filter_map(|s| s.parse().ok()).collect();
        match v.len() {
            2 => pts.push((v[0], v[1])),
            3 => pts.push((v[0], v[1] - v[2])),
            0 => {}
            _ => panic!("line needs `mu value` or `mu a b`: {l}"),
        }
    }
    pts.sort_by(|p, q| q.0.partial_cmp(&p.0).unwrap());
    pts
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    assert!(a.first().map(|s| s == "WIN").unwrap_or(false), "usage: lorentz1q WIN [log:<L>] [pow:<P>] [syn]");
    let (mut pl, mut pp, mut syn) = (0.0f64, 0.0f64, false);
    let mut alt: Option<String> = None;
    for x in &a[1..] {
        if let Some(v) = x.strip_prefix("log:") {
            pl = v.parse().unwrap();
        } else if let Some(v) = x.strip_prefix("pow:") {
            pp = v.parse().unwrap();
        } else if let Some(v) = x.strip_prefix("alt:") {
            alt = Some(v.to_string());
        } else if x == "syn" {
            syn = true;
        } else {
            panic!("unknown argument {x}");
        }
    }
    let mut pts: Vec<(f64, f64)> = Vec::new();
    if syn {
        for k in 0..10 {
            let m = 0.2 / f64::powi(2.0, k);
            pts.push((m, 0.08 - 0.35 * m - 0.19 * m * m.ln() + 0.6 * m * m));
        }
    } else {
        let mut t = String::new();
        std::io::Read::read_to_string(&mut std::io::stdin(), &mut t).unwrap();
        pts = read_pts(&t);
    }
    pts.sort_by(|p, q| q.0.partial_cmp(&p.0).unwrap());
    let n = pts.len();
    assert!(n >= 5, "five regulators or more");
    for w in pts.windows(2) {
        assert!((w[0].0 / w[1].0 - 2.0).abs() < 1e-9, "the regulators halve");
    }
    let mu: Vec<f64> = pts.iter().map(|p| p.0).collect();
    let y: Vec<f64> = pts.iter().map(|p| p.1 + pl * p.0.ln() + pp / p.0).collect();
    let (wa, wb) = (n - 5..n - 1, n - 4..n);
    let (xa, xb) = (intercept(&mu[wa.clone()], &y[wa.clone()]), intercept(&mu[wb.clone()], &y[wb.clone()]));
    let (la, lb) = (log_coeff(&mu[wa.clone()], &y[wa.clone()]), log_coeff(&mu[wb.clone()], &y[wb.clone()]));
    let lnmu: Vec<f64> = mu[wb.clone()].iter().map(|m| m.ln()).collect();
    let k = intercept(&mu[wb.clone()], &lnmu);
    println!("WIN n={} Wa={:?} Wb={:?} plant log={} pow={}", n, &mu[wa], &mu[wb.clone()], pl, pp);
    println!("x(Wa)={:.9} x(Wb)={:.9} |x(Wb)-x(Wa)|={:.3e}", xa, xb, (xb - xa).abs());
    println!("L(Wa)={:.6e} L(Wb)={:.6e} K={:.6}", la, lb, k);
    let ratio = lb / la;
    let kind = if !(ratio > 0.0) {
        "none"
    } else if ratio < 0.85 {
        "decaying"
    } else if ratio <= 1.5 {
        "log-like"
    } else if ratio <= 1.8 {
        "undetermined"
    } else {
        "power"
    };
    let runs = la * lb > 0.0 && lb.abs() >= L_BAR + (la - lb).abs();
    let settings = alt.map(|f| {
        let q = read_pts(&std::fs::read_to_string(&f).unwrap());
        let m = q.len();
        assert!(m >= 4, "alt needs four regulators or more");
        let (am, ay): (Vec<f64>, Vec<f64>) = q[m - 4..].iter().map(|p| (p.0, p.1 + pl * p.0.ln() + pp / p.0)).unzip();
        for (u, v) in am.iter().zip(&mu[wb.clone()]) {
            assert!((u / v - 1.0).abs() < 1e-9, "alt's last four regulators are Wb");
        }
        (intercept(&am, &ay) - xb).abs()
    });
    let log_term = k.abs() * lb.abs().max(L_RES);
    let n_floor = settings.map(|s| 3.0 * s.max((xb - xa).abs()) + log_term);
    let tail = match (settings, n_floor) {
        (Some(s), Some(nf)) => format!("settings_term={:.3e} N={:.3e}", 3.0 * s, nf),
        _ => "settings_term=absent N=absent".to_string(),
    };
    if runs && kind != "decaying" {
        println!("outcome=QR kind={} L={:.6e} ratio L(Wb)/L(Wa)={:.4}", kind, lb, ratio);
    } else if (xb - xa).abs() > X_BAR {
        println!("outcome=Q1b");
    } else {
        println!(
            "outcome=number x={:.9} window_term={:.3e} log_term={:.3e} {} ratio={}",
            xb,
            3.0 * (xb - xa).abs(),
            log_term,
            tail,
            if runs { format!("{:.4} decaying", ratio) } else { "n/a".to_string() }
        );
    }
}

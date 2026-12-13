//! JOIN-RATE-1's referee (`conformance/unify/JOIN_RATE1_STAKE.md`, frozen at `c41d2a36`; amendment 1): every value the host
//! computes, by `holon_unify::join_rate1`, printed one `name bits steps` line each for G-ARITH. The record's numbers come in as
//! `key=value` arguments, read by the host from their files (G-REC), so both sides start from the same strings.
//! usage: join_rate1_ref key=value ...   (keys: see `need` below)
use holon_unify::join_rate1::*;
use std::collections::HashMap;
use std::f64::consts::PI;

fn main() {
    let args: HashMap<String, String> =
        std::env::args().skip(1).filter_map(|a| a.split_once('=').map(|(k, v)| (k.to_string(), v.to_string()))).collect();
    let need = |k: &str| -> f64 { args.get(k).unwrap_or_else(|| panic!("missing {k}")).parse().unwrap() };
    let mut out: Vec<(String, f64, usize)> = Vec::new();
    let mut put = |n: &str, v: f64, s: usize| out.push((n.to_string(), v, s));

    let c = need("c");
    let yh = need("yH");
    let inv_u = need("invU");
    let mu_u = need("muU");
    let (pl, hc, gstar) = (need("pl"), need("hc"), need("gstar"));
    let ho_ratio = need("mmu") / need("mtau");
    let kap = need("kap");
    let fh = need("fh");

    // ---- line H
    put("int_rate_p", int_rate(1.0, 1.0, 0.0, 1024, 1.0 / 64.0, true), 1024);
    put("int_closed_p", int_closed(1.0, 1.0, 0.0), 0);
    put("int_rate_s", int_rate(1.0, 1.0, ho_ratio, 1024, 1.0 / 64.0, true), 1024);
    put("int_closed_s", int_closed(1.0, 1.0, ho_ratio), 0);
    put("int_rate_plant", int_rate(1.0, 1.0, 0.0, 1024, 1.0 / 64.0, false), 1024);
    put("fhalf", f_half(c, yh, 0.0), 0);
    put("fhalf_s", f_half(c, yh, yh * ho_ratio), 0);
    put("feedback", 2.0 * ho_ratio, 0);
    // G-ENG-N
    let u = 2f64.powi(-53);
    let m = 0.3;
    let e = (-kap).exp();
    let mut y = [0.3, 0.1, 0.2];
    let x0 = offdiag(&y, 1.0, 0.0);
    let (d0, t0) = (0.5 * (y[0] + y[1]) + y[2], y[0] + y[1]);
    let (mut wa, mut wd, mut wr, mut ymax) = (0.0f64, 0.0f64, 0.0f64, 0.3f64);
    let mut nrel = 0usize;
    for n in 1..=1024usize {
        let nf = n as f64;
        if x0 * (-kap * nf).exp() >= 1024.0 * 8.0 * nf * u * m {
            nrel = n;
        }
    }
    let mut xs = HashMap::new();
    for n in 1..=1024usize {
        read0(&mut y, 1.0, 0.0, e);
        let nf = n as f64;
        ymax = ymax.max(y[0].abs()).max(y[1].abs()).max(y[2].abs());
        let xn = offdiag(&y, 1.0, 0.0);
        let rf = x0 * (-kap * nf).exp();
        let an = 8.0 * nf * u * m + 3.0 * nf * u * x0.abs() * rf;
        wa = wa.max((xn - rf).abs() / an);
        let dn = 0.5 * (y[0] + y[1]) + y[2];
        wd = wd.max((dn - d0).abs() / (8.0 * nf * u * m)).max(((y[0] + y[1]) - t0).abs() / (8.0 * nf * u * m));
        if n <= nrel {
            wr = wr.max((xn / rf - 1.0).abs() / (2f64.powi(-10) + 3.0 * nf * u));
        }
        if [1, 10, 100, 270, 1024].contains(&n) {
            xs.insert(n, xn);
        }
    }
    for n in [1usize, 10, 100, 270, 1024] {
        put(&format!("engn_x{n}"), xs[&n], n);
    }
    put("engn_nrel", nrel as f64, 0);
    put("engn_worst_abs", wa, 1024);
    put("engn_worst_diag", wd, 1024);
    put("engn_worst_rel", wr, 1024);
    put("engn_ymax", ymax, 1024);
    // plant P-ENG-KAP2 at n = 10
    let mut yp = [0.3, 0.1, 0.2];
    let ep = (-kap / 2.0).exp();
    for _ in 0..10 {
        read0(&mut yp, 1.0, 0.0, ep);
    }
    put("engn_plant_x10", offdiag(&yp, 1.0, 0.0), 10);
    put("engn_ref_x10", x0 * (-kap * 10.0).exp(), 0);
    put("engn_a10", 8.0 * 10.0 * u * m + 3.0 * 10.0 * u * x0.abs() * (x0 * (-kap * 10.0).exp()), 0);

    // ---- line C: the gates on the paper's own running
    for (lab, t) in [("1e7", 1.0e7), ("1e13", 1.0e13)] {
        let q = ggs_couplings(2.0 * PI * t, 17.0 / 54.0, 4096, false);
        put(&format!("pin_{lab}"), gamma97(q[0], q[1], q[3], false), 4096);
        let q = ggs_couplings(t, 17.0 / 54.0, 4096, false);
        put(&format!("pinmu_{lab}"), gamma97(q[0], q[1], q[3], false), 4096);
        let q = ggs_couplings(2.0 * PI * t, 17.0 / 90.0, 4096, false);
        put(&format!("pin1790_{lab}"), gamma97(q[0], q[1], q[3], false), 4096);
    }
    for (lab, mu) in [("1e9", 1.0e9), ("1e12", 1.0e12)] {
        let q = ggs_couplings(mu, 17.0 / 54.0, 4096, false);
        for (i, nm) in ["g1", "g2", "g3", "ht"].iter().enumerate() {
            put(&format!("tab_{lab}_{nm}"), q[i].sqrt(), 4096);
        }
        let q = ggs_couplings(mu, 17.0 / 54.0, 4096, true);
        put(&format!("tabplant_{lab}_g1"), q[0].sqrt(), 0);
    }

    // ---- line C: the primary row and its band; the printed rows
    let ts_lab = ["a1", "a0.9559", "a1.08333", "a1.23667", "a1.26919"];
    let mut tstar = Vec::new();
    for (i, l) in ts_lab.iter().enumerate() {
        let t = t_star(pl, hc, gstar, need(&format!("n{i}")));
        put(&format!("tstar_{l}"), t, 0);
        tstar.push((l.to_string(), t));
    }
    for i in 0..3 {
        tstar.push((format!("J{i}"), need(&format!("tj{i}"))));
    }
    let m1 = need("m0");
    let e1 = need("err0");
    // one row: flat couplings (inv, ht) and the continuation from (inv, mu_u, y0) for dmu at T*_1
    let row = |tag: &str, inv: f64, mu0: f64, ht: f64, y0: [f64; 3], put: &mut dyn FnMut(&str, f64, usize)| -> (f64, f64) {
        let gu2 = 4.0 * PI / inv;
        let (g1sq, g2sq, htsq) = (3.0 / 5.0 * gu2, gu2, ht * ht);
        let r = gamma97(g1sq, g2sq, htsq, false);
        let (d58, dnlo, d12) = band_terms(g1sq, g2sq, htsq);
        let t1 = tstar[0].1;
        let s = |k: f64| {
            let q = mssm_above(inv, mu0, y0, k * PI * t1, 4096);
            gamma97(q[0], q[1], q[2], false)
        };
        let (s1, s2, s4) = (s(1.0), s(2.0), s(4.0));
        let dmu = (s1 / s2 - 1.0).abs().max((s4 / s2 - 1.0).abs());
        let ec = (d58 * d58 + dnlo * dnlo + d12 * d12 + dmu * dmu).sqrt();
        let fc = r / c;
        let x1 = m1 / (fh * fc);
        let e = x1 * (ec * ec + (e1 / m1) * (e1 / m1)).sqrt();
        for (n, v, st) in [
            ("g1sq", g1sq, 0), ("g2sq", g2sq, 0), ("Gl", gl(g1sq, g2sq), 0), ("GR", gr(g1sq), 0), ("gamma97", r, 0),
            ("gamma58", gamma58(g1sq, g2sq, htsq), 0), ("d58", d58, 0), ("dnlo", dnlo, 0), ("d12", d12, 0),
            ("sec_pi", s1, 4096), ("sec_2pi", s2, 4096), ("sec_4pi", s4, 4096), ("dmu", dmu, 4096), ("eC", ec, 4096),
            ("Fcoup", fc, 0), ("X1", x1, 0), ("e", e, 4096), ("lo", x1 - e, 4096), ("hi", x1 + e, 4096),
        ] {
            put(&format!("{tag}_{n}"), v, st);
        }
        (fc, ec)
    };
    let (fc, ec) = row("prim", inv_u, mu_u, yh, [yh; 3], &mut put);
    put("prim_coll_ratio", (3.0 / 5.0 * (4.0 * PI / inv_u) + 3.0 * (4.0 * PI / inv_u)) / (0.394 * 0.394 + 3.0 * 0.577 * 0.577), 0);
    row("r26", need("inv26"), need("mu26"), yh, [yh; 3], &mut put);
    row("r23", need("inv23"), need("mu23"), yh, [yh; 3], &mut put);
    row("rht", inv_u, mu_u, need("ht610"), [need("ht610"), yh, yh], &mut put);
    // the secondary row at each T* and its X at the cell of one
    let mut fcs = Vec::new();
    for (l, t) in &tstar {
        for (k, kn) in [(1.0, "pi"), (2.0, "2pi"), (4.0, "4pi")] {
            let q = mssm_above(inv_u, mu_u, [yh; 3], k * PI * t, 4096);
            put(&format!("sec_{l}_{kn}"), gamma97(q[0], q[1], q[2], false), 4096);
            if k == 2.0 {
                fcs.push((l.clone(), gamma97(q[0], q[1], q[2], false) / c, q));
            }
        }
        let q = ggs_couplings(2.0 * PI * t, 17.0 / 54.0, 4096, false);
        put(&format!("smT_{l}"), gamma97(q[0], q[1], q[3], false), 4096);
    }
    // the secondary row's own X_1: its couplings at 2 pi T*_1, its band terms there, dmu as the primary's
    {
        let (_, fcs1, q) = &fcs[0];
        let (d58, dnlo, d12) = band_terms(q[0], q[1], q[2]);
        let dmu = {
            let (a, b, d) = (
                gamma97_at(inv_u, mu_u, yh, PI * tstar[0].1),
                gamma97_at(inv_u, mu_u, yh, 2.0 * PI * tstar[0].1),
                gamma97_at(inv_u, mu_u, yh, 4.0 * PI * tstar[0].1),
            );
            (a / b - 1.0).abs().max((d / b - 1.0).abs())
        };
        let ecs = (d58 * d58 + dnlo * dnlo + d12 * d12 + dmu * dmu).sqrt();
        let x1 = m1 / (fh * fcs1);
        let e = x1 * (ecs * ecs + (e1 / m1) * (e1 / m1)).sqrt();
        for (n, v) in [("Fcoup", *fcs1), ("d58", d58), ("dnlo", dnlo), ("d12", d12), ("eC", ecs), ("X1", x1), ("e", e), ("lo", x1 - e), ("hi", x1 + e)] {
            put(&format!("secrow_{n}"), v, 4096);
        }
    }
    // X_a at the record's other points, primary and secondary
    for i in 1..5 {
        let (ma, ea) = (need(&format!("m{i}")), need(&format!("err{i}")));
        let xa = ma / (fh * fc);
        put(&format!("Xa_{}", ts_lab[i]), xa, 0);
        put(&format!("ea_{}", ts_lab[i]), xa * (ec * ec + (ea / ma) * (ea / ma)).sqrt(), 4096);
        let xs = ma / (fh * fcs[i].1);
        put(&format!("Xa_sec_{}", ts_lab[i]), xs, 4096);
    }
    put("lit_bdr", 8e-3 / c, 0);
    put("lit_ggs", (c / 2.0) / c, 0);

    for (n, v, s) in out {
        println!("{} {:016x} {}", n, v.to_bits(), s);
    }
}

fn gamma97_at(inv: f64, mu_u: f64, yh: f64, mu: f64) -> f64 {
    let q = mssm_above(inv, mu_u, [yh; 3], mu, 4096);
    gamma97(q[0], q[1], q[2], false)
}

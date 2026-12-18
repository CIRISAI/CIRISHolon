//! The two-sector walk's tables: `two_sector_walk 0..6`. Leptons evolve-then-read, antileptons read-then-evolve, the decay carries no CP phase and the two sectors take opposite orders.
//! Arithmetic on the two-flavour model's walk.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;

const KS: [f64; 5] = [8.0, 12.0, 20.0, 30.0, 46.0];
const PS: [f64; 2] = [0.3, 0.5];
const POINTS: [(f64, f64, f64); 3] = [(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)];

fn sgn(x: f64) -> char {
    if x > 0.0 { '+' } else if x < 0.0 { '-' } else { '0' }
}

fn table0() {
    println!("TABLE 0: the checks (a) to (f) at the three banked points (K, p, kappa); numbers behind the pass/fail of tests/two_sector.rs.");
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        println!("\nK = {}, p = {}, kappa = {}", k, p, kap);
        // (a)
        let mut worst_a: f64 = 0.0;
        for &n in [1.0, 4.0, 16.0, 64.0, 256.0].iter() {
            let e = edges_geo(n, 0.0);
            for ord in [Order::ER, Order::RE, Order::Sym] {
                let r = two_sector(&s, p, kap, &e, ord, ord, true, true);
                worst_a = worst_a.max(r.net_per_decay.abs() / r.total_per_decay.abs());
            }
        }
        println!("(a) same order, worst |net|/|total| over n = 1..256 and ER, RE, Sym: {:e}", worst_a);
        // (b)
        let nets: Vec<f64> = FRAME_LADDER.iter().map(|&n| net_asymmetry_with(&s, p, kap, n).net_per_decay).collect();
        let bs = bias_scan(&s, p, &[kap], &FRAME_LADDER)[0].clone();
        println!("(b) net per decay at n = 16, 32, ..., 512: {}", nets.iter().map(|v| format!("{:.5e}", v)).collect::<Vec<_>>().join(" "));
        println!("    order {:.5}, |net(16)|/|net(512)| = {:.3} (1/n would give 32)", bs.order, nets[0].abs() / nets[5].abs());
        // (c)
        let mut w0: f64 = 0.0;
        let mut wr: f64 = 0.0;
        let mut ww: f64 = 0.0;
        for &n in [1.0, 4.0, 16.0, 64.0, 256.0].iter() {
            let e = edges_geo(n, 0.0);
            let a = two_sector(&s, p, 0.0, &e, Order::ER, Order::RE, true, true);
            let b = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, false);
            let c = two_sector(&s, p, kap, &e, Order::ER, Order::RE, false, true);
            w0 = w0.max(a.net_per_decay.abs() / a.total_per_decay.abs());
            wr = wr.max(b.net_per_decay.abs() / b.total_per_decay.abs());
            ww = ww.max(c.net_per_decay.abs() / c.total_per_decay.abs());
        }
        println!("(c) worst |net|/|total|: kappa = 0 {:e}, read off {:e}, washout off {:e}", w0, wr, ww);
        // (d)
        let e = edges_geo(32.0, 0.0);
        let a = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, true);
        let b = two_sector(&s, p, kap, &e, Order::RE, Order::ER, true, true);
        println!("(d) n = 32: net(ER,RE) = {:.8e}, net(RE,ER) = {:.8e}, sum = {:e}", a.net_per_decay, b.net_per_decay, a.net_per_decay + b.net_per_decay);
        // (e)
        let (c, ce, _) = defect_coefficient_ladder(&s, p, kap, &FRAME_LADDER);
        let n = 512.0;
        let net = net_asymmetry_with(&s, p, kap, n);
        let sym = walk(&s, p, &[kap], &edges_geo(n, 0.0), Order::Sym, true, true)[0] / net.decays;
        let tol = 6.0 * c.abs().max(0.05) / n + ce;
        println!("(e) banked c = {:.6e} (err {:.1e}); -n net/sym at n = 512: {:.6e}; difference {:.2e}; stated tolerance {:.2e}", c, ce, -n * net.net_per_decay / sym, (-n * net.net_per_decay / sym - c).abs(), tol);
        // (f)
        print!("(f) total/(2 sym) - 1 times n^2 at n = 64, 128, 256, 512 (limit 10):");
        let mut me = f64::MAX;
        let mut ma = f64::MAX;
        for &n in [64.0, 128.0, 256.0, 512.0].iter() {
            let e = edges_geo(n, 0.0);
            let r = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, true);
            let sym = walk(&s, p, &[kap], &e, Order::Sym, true, true)[0] / r.decays;
            print!(" {:.4}", (r.total_per_decay / (2.0 * sym) - 1.0) * n * n);
            for sec in [&r.lepton, &r.antilepton] {
                me = me.min(sec.min_excess_eig);
                ma = ma.min(sec.min_abs_eig);
            }
        }
        println!("\n    smallest eigenvalue of any sector's excess over the walk: {:e}; of its absolute population: {:.12}", me, ma);
    }
}

fn table1() {
    println!("TABLE 1: frame bias b(kappa) = lim n * (net asymmetry per decay) / (symmetric yield per decay); lepton = ER, antilepton = RE, epsilon = 0 in the decay. b = -c of FRAME_COEFF. Ladder n = 16..512, Richardson on the last three rungs; b_err = |R(512) - R(256)|; order = slope of -ln|net| on ln n, last three rungs; sign = sign of the net (lepton minus antilepton) asymmetry; eff = symmetric single-sector yield per decay at n = 512.");
    let kap = geomspace(0.05, 50.0, 13);
    for &k in KS.iter() {
        let s = source(k);
        for &p in PS.iter() {
            println!("\nK = {}, p = {}", k, p);
            println!("{:>9} {:>13} {:>10} {:>5} {:>7} {:>11}", "kappa", "b", "b_err", "sign", "order", "eff");
            let sc = bias_scan(&s, p, &kap, &FRAME_LADDER);
            for (i, &x) in kap.iter().enumerate() {
                println!("{:>9.4} {:>13.5e} {:>10.2e} {:>5} {:>7.4} {:>11.5}", x, sc[i].b, sc[i].b_err, sgn(sc[i].net_top), sc[i].order, sc[i].eff);
            }
        }
    }
}

fn table2() {
    println!("TABLE 2: the effective CP asymmetry per decay at n frames per Hubble time. Definitions, from the two-sector equations (lepton = ER, antilepton = RE, per decay):");
    println!("  eps_trace = (lepton - antilepton) of the trace put in by the SOURCE and READ steps, washout not applied = (src_L + read_L - src_Lbar - read_Lbar)/decays. The read has no trace component and the source is the same decay rate in both sectors, so it is zero: no net asymmetry is produced by any source or read term.");
    println!("  eps_p = (lepton - antilepton) of the injection into the washed (p) channel by the source and read steps, per decay (the part that washout then attacks).");
    println!("  eff = the single-matrix model's Tr at unit epsilon, symmetric order, per decay, same (K, p, kappa, n).");
    println!("  net = final (lepton - antilepton) trace per decay. eps_eff = net/eff (the number that, put in as epsilon in the single-matrix model, gives this final asymmetry: the only definition that makes final = eps_eff * eff hold, since eps_trace is zero); n*eps_eff = its limit.");
    for &(k, p) in [(12.0, 0.3), (30.0, 0.3)].iter() {
        let s = source(k);
        for &kap in [0.1, 0.3, 1.0, 3.0, 10.0].iter() {
            println!("\nK = {}, p = {}, kappa = {}", k, p, kap);
            println!("{:>5} {:>11} {:>13} {:>10} {:>13} {:>13} {:>11}", "n", "eps_trace", "eps_p", "eff", "net", "eps_eff", "n*eps_eff");
            for &n in FRAME_LADDER.iter() {
                let e = edges_geo(n, 0.0);
                let t = Ticks::new(&s, &e);
                let r = two_sector_ticks(&t, p, kap, Order::ER, Order::RE, true, true);
                let eps_tr = (r.lepton.src_trace + r.lepton.read_trace - r.antilepton.src_trace - r.antilepton.read_trace) / r.decays;
                let eps_p = (r.lepton.inj_p - r.antilepton.inj_p) / r.decays;
                let eff = sym_yield_per_decay(&s, &t, &e, p, &[kap])[0];
                let ee = r.net_per_decay / eff;
                println!("{:>5} {:>11.2e} {:>13.5e} {:>10.5} {:>13.5e} {:>13.5e} {:>11.5}", n, eps_tr, eps_p, eff, r.net_per_decay, ee, n * ee);
            }
        }
    }
}

fn table3() {
    let (eta, mpl, gs, dil) = (6.1e-10, 1.2209e19, 106.75f64, 0.0096);
    let cc = 1.66 * gs.sqrt();
    println!("TABLE 3: A = lim n * (final net asymmetry per decay) (Richardson, ladder 16..512), scanned over 61 log-spaced kappa from 0.05 to 50 with parabolic refinement of |A| in ln kappa. Taken by MAGNITUDE (the sign of the net is printed: leptons are ER, so the net is negative where the banked c is positive). A literal max of the signed value is given after.");
    println!("The table is the fixed-count ladder's A_max in the banked normalisation, which is twice the per-decay value (one decay feeds one sector); the per-decay epoch on the frame's own walk is measured in CONST_TAU_WALK.md (1.25e16 to 1.85e16 GeV). The n_obs, T* and H* below are arithmetic from that A_max under two stated assumptions: eta_obs is the frame-produced asymmetry, and one frame is one Planck time.");
    println!("constants: eta_obs = {:e}, dilution = {}, M_Pl = {:e} GeV, g* = {}, H = 1.66 sqrt(g*) T^2/M_Pl (coefficient {:.6})", eta, dil, mpl, gs, cc);
    println!("n_obs = {} * A_max / eta_obs;  T* = M_Pl / sqrt(1.66 sqrt(g*) n_obs);  H* = 1.66 sqrt(g*) T*^2 / M_Pl.", dil);
    let kap = geomspace(0.05, 50.0, 61);
    let lk: Vec<f64> = kap.iter().map(|x| x.ln()).collect();
    println!("{:>5} {:>5} {:>10} {:>9} {:>5} {:>13} {:>13} {:>13} {:>13}", "K", "p", "kappa*", "interior", "sign", "A_max", "n_obs", "T* (GeV)", "H* (GeV)");
    let mut signed_rows: Vec<(f64, f64, f64, f64, bool)> = Vec::new();
    for &k in KS.iter() {
        let s = source(k);
        for &p in PS.iter() {
            let sc = bias_scan(&s, p, &kap, &FRAME_LADDER);
            let a: Vec<f64> = sc.iter().map(|b| b.a_lim).collect();
            let ab: Vec<f64> = a.iter().map(|v| v.abs()).collect();
            let (kp, av, inter) = peak(&lk, &ab);
            // sign at the grid point nearest the peak
            let i = (0..kap.len()).min_by(|&x, &y| (lk[x] - kp.ln()).abs().partial_cmp(&(lk[y] - kp.ln()).abs()).unwrap()).unwrap();
            let sg = sgn(a[i]);
            let n_obs = dil * av / eta;
            let t = mpl / (cc * n_obs).sqrt();
            let h = cc * t * t / mpl;
            println!("{:>5} {:>5} {:>10.4} {:>9} {:>5} {:>13.5e} {:>13.5e} {:>13.5e} {:>13.5e}", k, p, kp, inter, sg, av, n_obs, t, h);
            let (kq, aq, iq) = peak(&lk, &a);
            signed_rows.push((k, p, kq, aq, iq));
        }
    }
    println!("\nLiteral maximum of the SIGNED n*net over kappa (the positive branch; where the grid maximum sits on the edge it is not refined):");
    println!("{:>5} {:>5} {:>10} {:>9} {:>13} {:>13} {:>13} {:>13}", "K", "p", "kappa*", "interior", "A_max", "n_obs", "T* (GeV)", "H* (GeV)");
    for (k, p, kq, aq, iq) in signed_rows {
        if aq > 0.0 {
            let n_obs = dil * aq / eta;
            let t = mpl / (cc * n_obs).sqrt();
            let h = cc * t * t / mpl;
            println!("{:>5} {:>5} {:>10.4} {:>9} {:>13.5e} {:>13.5e} {:>13.5e} {:>13.5e}", k, p, kq, iq, aq, n_obs, t, h);
        } else {
            println!("{:>5} {:>5} {:>10.4} {:>9} {:>13.5e}   (no positive value on the grid; the signed maximum is <= 0)", k, p, kq, iq, aq);
        }
    }
}

const KS60: [f64; 4] = [50.0, 55.0, 55.2, 60.0];
const TARGET_A: f64 = 6.1e-10 * 4.76e4 / 0.0096;

/// TABLE 4: the K > 46 rows of TWO_SECTOR_K60_STAKE.md, A_max by magnitude as in table 3, plus the convergence at the peak and the crossing of TARGET_A.
fn table4() {
    let (eta, mpl, gs, dil) = (6.1e-10, 1.2209e19, 106.75f64, 0.0096);
    let cc = 1.66 * gs.sqrt();
    println!("TABLE 4: the washout rows K = 50, 55, 55.2, 60, same method as table 3 (61 log-spaced kappa 0.05..50, parabolic refinement of |A| in ln kappa, ladder 16..512, Richardson). A_target = 6.1e-10 x 4.76e4 / 0.0096 = {:.5e}. Stake: crossing inside 54.8 to 55.5 for both p (TWO_SECTOR_K60_STAKE.md).", TARGET_A);
    println!("order and a_err are read at the grid kappa nearest the peak: order = slope of -ln|net| on ln n, a_err = |R(512) - R(256)| / |A|.");
    let kap = geomspace(0.05, 50.0, 61);
    let lk: Vec<f64> = kap.iter().map(|x| x.ln()).collect();
    println!("{:>5} {:>5} {:>10} {:>9} {:>5} {:>13} {:>13} {:>13} {:>13} {:>8} {:>10}", "K", "p", "kappa*", "interior", "sign", "A_max", "n_obs", "T* (GeV)", "H* (GeV)", "order", "a_err/A");
    let mut rows: Vec<(f64, f64, f64)> = Vec::new(); // (p, K, A)
    for &k in KS60.iter() {
        let s = source(k);
        for &p in PS.iter() {
            let sc = bias_scan(&s, p, &kap, &FRAME_LADDER);
            let a: Vec<f64> = sc.iter().map(|b| b.a_lim).collect();
            let ab: Vec<f64> = a.iter().map(|v| v.abs()).collect();
            let (kp, av, inter) = peak(&lk, &ab);
            let i = (0..kap.len()).min_by(|&x, &y| (lk[x] - kp.ln()).abs().partial_cmp(&(lk[y] - kp.ln()).abs()).unwrap()).unwrap();
            // |R(512) - R(256)| of n*net at the peak kappa: the same scan on the ladder 8..256 gives R(256); two_sector.rs is hashed evidence and is not touched
            let aerr = (sc[i].a_lim - bias_scan(&s, p, &[kap[i]], &[8.0, 16.0, 32.0, 64.0, 128.0, 256.0])[0].a_lim).abs();
            let n_obs = dil * av / eta;
            let t = mpl / (cc * n_obs).sqrt();
            let h = cc * t * t / mpl;
            println!("{:>5} {:>5} {:>10.4} {:>9} {:>5} {:>13.5e} {:>13.5e} {:>13.5e} {:>13.5e} {:>8.4} {:>10.2e}", k, p, kp, inter, sgn(a[i]), av, n_obs, t, h, sc[i].order, aerr / sc[i].a_lim.abs());
            rows.push((p, k, av));
        }
    }
    println!("\nCrossing of A_max = {:.5e} (linear interpolation of ln A on ln K through the rows above):", TARGET_A);
    let mut inside_all = true;
    for &p in PS.iter() {
        let r: Vec<(f64, f64)> = rows.iter().filter(|x| x.0 == p).map(|x| (x.1.ln(), x.2.ln())).collect();
        let t = TARGET_A.ln();
        let mut cross = f64::NAN;
        for w in r.windows(2) {
            if (w[0].1 - t) * (w[1].1 - t) <= 0.0 {
                cross = (w[0].0 + (t - w[0].1) / (w[1].1 - w[0].1) * (w[1].0 - w[0].0)).exp();
            }
        }
        let inside = cross >= 54.8 && cross <= 55.5;
        inside_all &= inside;
        println!("p = {}: K_cross = {:.4}  ({})", p, cross, if inside { "inside 54.8 to 55.5" } else { "OUTSIDE 54.8 to 55.5" });
    }
    println!("VERDICT: {}", if inside_all { "MET" } else { "MISS" });
}

/// TABLE 5: the plant at the new K.
fn table5() {
    println!("TABLE 5: the plant. Both sectors in the same order (ER-ER, RE-RE, Sym-Sym): worst |net|/|total| over n = 16..512, kappa = 0.1, 0.2, 0.3, 1 and p = 0.3, 0.5, at each new K. Stake: <= 1e-12.");
    for &k in KS60.iter() {
        let s = source(k);
        let mut worst: f64 = 0.0;
        for &p in PS.iter() {
            for &kap in [0.1, 0.2, 0.3, 1.0].iter() {
                for &n in FRAME_LADDER.iter() {
                    let e = edges_geo(n, 0.0);
                    for ord in [Order::ER, Order::RE, Order::Sym] {
                        let r = two_sector(&s, p, kap, &e, ord, ord, true, true);
                        worst = worst.max(r.net_per_decay.abs() / r.total_per_decay.abs());
                    }
                }
            }
        }
        println!("K = {:>5}: worst |net|/|total| = {:e}  ({})", k, worst, if worst <= 1e-12 { "plant holds" } else { "PLANT FAILS" });
    }
}

/// TABLE 6: the order coefficient c_max = max over kappa of c (the one-sector defect, c = -b of the two-sector walk), 121-point kappa grid 1e-2..1e4,
/// parabolic refinement in ln kappa, ladder 16..512 as FRAME_COEFF.md table 4, at K = 50, 55, 60, beside the closed form's forward values of ORDER_LIMIT1_RESULTS.md.
fn table6() {
    println!("TABLE 6: c_max(K) = max over the 121-point kappa grid (1e-2..1e4, parabolic refinement in ln kappa) of c = lim n D(n), ladder 16..512 (the method of FRAME_COEFF.md table 4). Closed-form forward values (ORDER_LIMIT1_RESULTS.md, p = 0.5, written before this table): 0.3508, 0.3523, 0.3537 at K = 50, 55, 60.");
    let kg = kgrid();
    let lk: Vec<f64> = kg.iter().map(|x| x.ln()).collect();
    println!("{:>5} {:>5} {:>10} {:>10} {:>10} {:>12} {:>10}", "K", "p", "kappa@max", "c_max", "forward", "c - forward", "interior");
    for (&k, &fw) in [50.0, 55.0, 60.0].iter().zip([0.3508, 0.3523, 0.3537].iter()) {
        let s = source(k);
        for &p in PS.iter() {
            let sc = defect_coefficient_scan(&s, p, &kg, &FRAME_LADDER);
            let c: Vec<f64> = sc.iter().map(|t| t.0).collect();
            let (km, cm, inter) = peak(&lk, &c);
            println!("{:>5} {:>5} {:>10.4} {:>10.5} {:>10.4} {:>12.5} {:>10}", k, p, km, cm, fw, cm - fw, inter);
        }
    }
}

fn main() {
    match std::env::args().nth(1).as_deref() {
        Some("0") => table0(),
        Some("1") => table1(),
        Some("2") => table2(),
        Some("3") => table3(),
        Some("4") => table4(),
        Some("5") => table5(),
        Some("6") => table6(),
        _ => eprintln!("usage: two_sector_walk 0|1|2|3|4|5"),
    }
}

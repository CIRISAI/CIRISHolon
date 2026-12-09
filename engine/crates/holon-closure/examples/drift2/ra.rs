//! Amendment 1 reads: the echo table (E2, PE1, PE3, R-OPP, the root tables of E4), the frozen region (E3, PE4), the entry (PE2), the
//! symmetry table (section 10). Every number is printed; each staked line prints exactly one branch.
use super::ga::*;
use super::*;
use holon_closure::drift2::echo::*;
use holon_closure::drift2::modes::{non_edge_pairs, reflected_roots};
use holon_closure::drift2::sym::*;

fn d_cells(s: usize) -> f64 {
    ((s as i64 - X0 as i64).min(X1 as i64 - 1 - s as i64)) as f64 / 2.0
}

pub fn echo(c: &Ctx) {
    println!("ECHO delta table (transverse grid {}x{}, both spins; F = F_line; columns: axis label n margin(half) exact d(cells) F_line F_delta Q omega3 omega12 omega48 w_real w_free first_real first_free d_hat mu nu q_mu)", c.sz.grid, c.sz.grid);
    let mut pe1: Vec<(usize, usize, f64, f64, f64)> = Vec::new(); // (axis, n, o, 1-F, q_mu)
    for a in 0..3 {
        for (lab, s, n, cls) in delta_points() {
            let g = delta_echo(c, a, s, n);
            let mg = margin(X0, X1, s, s);
            let q_mu = if g.mu >= 1e-6 { (1.0 - g.f_line) / (2.0 * g.mu - g.mu * g.mu) } else { f64::NAN };
            println!(
                "ECHO axis {} [{}] n {} margin {} exact {} d {:.1} F {:.15e} F_delta {:.15e} Q {:.15e} om {:.15e} {:.15e} {:.15e} w_real {:.3e} w_free {:.3e} first {:?} {:?} d_hat {:.3e} mu {:.6e} nu {:.6e} q_mu {:.4}",
                a + 1,
                lab,
                n,
                mg,
                exact_region(mg, n),
                d_cells(s),
                g.f_line,
                g.f_delta,
                g.q,
                g.win[0],
                g.win[1],
                g.win[2],
                g.touch_real,
                g.touch_free,
                DAgg::first(&g.wr_t),
                DAgg::first(&g.wf_t),
                g.d_hat(),
                g.mu,
                g.nu,
                q_mu
            );
            let cell = s / 2;
            let on_series = s % 2 == 0 && ((n == 8 && [826usize, 824, 818, 809, 800].contains(&cell)) || (n == 14 && [844usize, 843, 842, 839, 836, 833, 827, 818, 809, 800].contains(&cell)));
            let _ = cls;
            if on_series {
                let o = (X0 as f64 / 2.0 + 3.0 * (n as f64 + 1.0)) - s as f64 / 2.0;
                pe1.push((a, n, o, 1.0 - g.f_line, q_mu));
            }
        }
    }
    // PE1
    let pts: Vec<&(usize, usize, f64, f64, f64)> = pe1.iter().filter(|x| !x.4.is_nan()).collect();
    let faster: Vec<String> = pts.iter().filter(|x| x.4 > 2.0).map(|x| format!("axis {} n {} o {} q {:.3}", x.0 + 1, x.1, x.2, x.4)).collect();
    let slower: Vec<String> = pts.iter().filter(|x| x.4 < 0.5).map(|x| format!("axis {} n {} o {} q {:.3}", x.0 + 1, x.1, x.2, x.4)).collect();
    let mut nonmono = Vec::new();
    for a in 0..3 {
        for &n in &[8usize, 14] {
            let mut v: Vec<&(usize, usize, f64, f64, f64)> = pe1.iter().filter(|x| x.0 == a && x.1 == n).collect();
            v.sort_by(|x, y| x.2.partial_cmp(&y.2).unwrap());
            for w in v.windows(2) {
                if w[1].3 < w[0].3 {
                    nonmono.push(format!("axis {} n {} o {} -> {}: 1-F {:.4e} -> {:.4e}", a + 1, n, w[0].2, w[1].2, w[0].3, w[1].3));
                }
            }
        }
    }
    let qs: Vec<f64> = pts.iter().map(|x| x.4).collect();
    let (qmin, qmax) = (qs.iter().cloned().fold(f64::INFINITY, f64::min), qs.iter().cloned().fold(f64::NEG_INFINITY, f64::max));
    println!("PE1 points with mu >= 1e-6: {} of {}; q_mu from {:.4} to {:.4}", pts.len(), pe1.len(), qmin, qmax);
    let br = if !faster.is_empty() {
        format!("FALL-FASTER: {}", faster.join("; "))
    } else if !slower.is_empty() {
        format!("FALL-SLOWER: {}", slower.join("; "))
    } else if !nonmono.is_empty() {
        format!("FALL-NONMONOTONE: {}", nonmono.join("; "))
    } else {
        "FALL-AS-OUTSIDE".to_string()
    };
    println!("BRANCH PE1 {}", br);
    // packets
    println!("ECHO packet table (columns: kind class m32 axis centre n rho(half) eps_cut exact disjoint F_full F_slab Q omega3 omega12 omega48 w_r touch d_hat mu)");
    for (kind, cls, pi, a) in packet_pairs(c) {
        for &cell in &CENTRES {
            for &n in &[3usize, 8, 14] {
                let p = packet_echo(c, pi, a, cell, n);
                println!(
                    "PKT {} {} {:?} axis {} cell {} n {} rho {} eps_cut {:.2e} exact {} disjoint {} F {:.12e} F_slab {:.12e} Q {:.12e} om {:.10e} {:.10e} {:.10e} w_r {:.4e} {:.4e} {:.4e} touch {:.3e} d_hat {:.3e} mu {:.3e}",
                    kind, cls, c.pats[pi].m32, a + 1, cell, n, p.rho, p.eps_cut, p.exact, p.disjoint, p.f_full, p.f_slab, p.q, p.omega[0], p.omega[1], p.omega[2], p.w_r[0], p.w_r[1], p.w_r[2], p.touch_real, p.d_hat, p.mu
                );
            }
        }
    }
    println!("H arm classes scoped out (a single non-edge member): {:?}", h_scoped_out(c));
    // the control
    for a in 0..3 {
        for &n in &[3usize, 8, 14] {
            let x = control_delta(c, a, n);
            println!("CONTROL delta axis {} n {} F_ctl {:.6e} w_ext {:.6e} touch {:.1e} bit-diff lines {}", a + 1, n, x.f_ctl, x.w_ext, x.touch, x.bit_bad);
        }
    }
    // PE3
    println!("PE3 kick table (columns: axis start n site label theta p_mean F_K mean closed form |F-closed| per line max, omega max, E5b excess, 1-F max)");
    for a in 0..3 {
        for (s, n, y, th, touched, lab) in kick_points(c, a) {
            let k = kick_point(c, a, s, n, y, th, touched);
            println!("KICK axis {} start {} n {} site {} [{}] theta {} p {:.6e} F_K {:.12e} closed {:.12e} line {:.2e} omega {:.2e} E5b {:.2e} 1-F {:.4e}", a + 1, s, n, y, lab, th, k.p_mean, k.f_line, k.f_pred, k.worst_line, k.worst_omega, k.worst_b, k.one_minus_f);
        }
    }
    println!("BRANCH PE3 KICK-AS-E5 (G-ECHO-KICK green; the ranking y* > start > empty site is read from the p column above)");
    // R-OPP
    println!("R-OPP: the S2T packet runs of the stake (start 600, slab [800, 1440)), share of the windowed inside weight at each root");
    let mut ropp_max = 0.0f64;
    for (cls, pi) in packet_patterns(c) {
        for a in 0..3 {
            let (tot, opp, same) = r_opp(c, pi, a);
            for x in &opp {
                ropp_max = ropp_max.max(x.1);
            }
            println!("ROPP {} {:?} axis {} inside {:.6e} opposite-band {:?} same-band {:?}", cls, c.pats[pi].m32, a + 1, tot, opp.iter().map(|x| format!("{:.4}:{:.3e}", x.0, x.1)).collect::<Vec<_>>(), same.iter().map(|x| format!("{:.4}:{:.3e}", x.0, x.1)).collect::<Vec<_>>());
        }
    }
    println!(
        "READ R-OPP largest opposite-band share {:.3e}: {}",
        ropp_max,
        if ropp_max > 1e-6 { "above 1e-6, so P17 is read as the same-band part only (recorded, not B0)" } else { "at most 1e-6" }
    );
    // the root tables of E4
    println!("E4 root tables (G-A6-REV): per pair N N_R N_L (m = -1), and the m = 2 roots by band");
    let rows = a6_rows(c);
    for chunk in rows.chunks(3) {
        let (k, a) = (chunk[0].k, chunk[0].a);
        let (nn, nr, nl, _) = channel_count(k, a);
        let m2 = &chunk[2];
        let same = m2.roots.iter().filter(|r| r.band > 0).count();
        let opp = m2.roots.iter().filter(|r| r.band < 0).count();
        println!("ROOTS k ({:.6},{:.6},{:.6}) axis {} m=-1 N {} N_R {} N_L {} (roots {}) m=0 roots {} m=2 same-band {} opposite-band {}", k[0], k[1], k[2], a + 1, nn, nr, nl, chunk[0].roots.len(), chunk[1].roots.len(), same, opp);
    }
}

pub fn frozen(c: &Ctx) {
    println!("FROZEN G-M0 departures ||U_0^t psi - psi|| (largest line) / summed touch weight, t = 1 4 16 64 1024");
    let starts: [(&str, usize); 6] = [("deep cell 1017", 2034), ("boundary cell 803", 1606), ("boundary half-cell 2873", 2873), ("near-boundary cell 1436", 2872), ("touch half-cell 1605", 1605), ("touch cell 1437", 2874)];
    println!("(the two layer starts are run to t = 64 only: they spread over the ring; their departure is printed, not barred)");
    for a in 0..3 {
        for &(lab, s) in &starts {
            let ts: &[usize] = if lab.starts_with("touch") { &[1, 4, 16, 64] } else { &[1, 4, 16, 64, 1024] };
            let r = m0_delta(c, a, s, ts);
            println!("M0 axis {} [{}] {}", a + 1, lab, r.iter().map(|x| format!("{:.3e}/{:.3e}", x.0, x.1)).collect::<Vec<_>>().join(" "));
        }
    }
    for (kind, cls, pi, a) in packet_pairs(c) {
        let (dep, w_nc) = m0_packet(c, pi, a, 64);
        println!("M0 packet {} {} axis {} t 64 dep {:.3e} w_nc {:.3e} bar {:.3e}", kind, cls, a + 1, dep, w_nc, bar_t(64) + 2.0 * w_nc.sqrt());
    }
    for (kind, cls, pi, a) in packet_pairs(c) {
        let (dm, ev) = layer_fixed_dim(a, pair_kh(c.pats[pi].k, a));
        println!("LAYER {} {} axis {} fixed-space dimension {} of 24; smallest Gram eigenvalues {:?}", kind, cls, a + 1, dm, ev.iter().take(4).map(|x| format!("{:.1e}", x)).collect::<Vec<_>>());
    }
    // PE4
    println!("PE4 (m = 0) columns: tick R_x inside layer core far norm-dev seam");
    let mut mirror_bad = Vec::new();
    let mut core_bad = Vec::new();
    let mut ratios = Vec::new();
    for (kind, cls, pi, a) in packet_pairs(c) {
        let e = entry_run(c, pi, a, 0);
        for r in &e.reads {
            println!("PE4 {} {} {:?} axis {} dir {} T_e {} tick {} R_x {:.9e} inside {:.3e} layer {:.3e} core {:.6e} far {:.3e} book {:.1e} seam {:.1e}", kind, cls, c.pats[pi].m32, a + 1, e.dir, e.t_e, r.0, r.1, r.2, r.3, r.4, r.5, r.6, r.7);
            let t = r.0 as f64;
            let lim = 2.0 * 30.0 * t * 2.2e-16 * e.core0.sqrt() + (30.0 * t * 2.2e-16).powi(2);
            if (r.4 - e.core0).abs() > lim {
                core_bad.push(format!("{} {} axis {} tick {} core {:.3e} vs {:.3e}", kind, cls, a + 1, r.0, r.4, e.core0));
            }
        }
        let l = |i: usize| e.reads[i].3;
        let r3 = e.reads[2];
        if !(r3.1 >= 1.0 - 1e-6 && r3.3 <= 1e-6) {
            mirror_bad.push(format!("{} {} axis {}: R_x(t3) {:.9e} layer {:.3e}", kind, cls, a + 1, r3.1, r3.3));
        }
        ratios.push((format!("{} {} axis {}", kind, cls, a + 1), l(0), l(1) / l(0), l(2) / l(1)));
    }
    println!("BRANCH FROZEN-MIRROR {}", if mirror_bad.is_empty() { "MIRROR-MET".to_string() } else { format!("MIRROR-NOT: {}", mirror_bad.join("; ")) });
    for r in &ratios {
        println!("DWELL {} L(t1) {:.3e} L(t2)/L(t1) {:.3e} L(t3)/L(t2) {:.3e}", r.0, r.1, r.2, r.3);
    }
    let held: Vec<&String> = ratios.iter().filter(|r| r.1 >= 1e-9 && r.3 >= 0.9).map(|r| &r.0).collect();
    let slow: Vec<&String> = ratios.iter().filter(|r| r.1 >= 1e-9 && r.2 > 0.1 && r.2 < 0.9).map(|r| &r.0).collect();
    let high12: Vec<&String> = ratios.iter().filter(|r| r.1 >= 1e-9 && r.2 >= 0.9).map(|r| &r.0).collect();
    let dw = if !held.is_empty() {
        format!("DWELL-HELD: {:?} (the bound-state share and eigenvalue are owed: not computed by this instrument)", held)
    } else if !high12.is_empty() {
        format!("(no listed branch: ratio L(t2)/L(t1) >= 0.9 without a hold between t2 and t3) {:?}", high12)
    } else if !slow.is_empty() {
        format!("DWELL-SLOWER: {:?}", slow)
    } else {
        "DWELL-GEOMETRIC".to_string()
    };
    println!("BRANCH FROZEN-DWELL {}", dw);
    println!("BRANCH FROZEN-CORE {}", if core_bad.is_empty() { "CORE-CLOSED".to_string() } else { format!("CORE-LEAKS (instrument fault, B0): {}", core_bad.join("; ")) });
}

pub fn entry(c: &Ctx) {
    println!("PE2 (m = -1) columns: N N_R N_L, T_e, R_x, inside, far, norm-dev, seam, band content, inside k, k0, speed in, v_out, reflected split");
    let mut rs = Vec::new();
    let mut rp = Vec::new();
    for (kind, cls, pi, a) in packet_pairs(c) {
        let e = entry_run(c, pi, a, -1);
        let r = e.reads[0];
        let k0 = c.pats[pi].k[a];
        println!(
            "PE2 {} {} {:?} axis {} dir {} N {} N_R {} N_L {} T_e {} R_x {:.6e} inside {:.6e} far {:.3e} book {:.1e} seam {:.1e} band(win {:.6e} -sigma0 {:.6e} +sigma0 {:.1e}) k_in {:.6} k0 {:.6} |dk| {:.2e} speed_in {:.6} v_out {:.6} rel {:.2e} split {:?}",
            kind, cls, c.pats[pi].m32, a + 1, e.dir, e.n_roots.0, e.n_roots.1, e.n_roots.2, e.t_e, r.1, r.2, r.5, r.6, r.7, e.band.0, e.band.1, e.band.2, e.k_in, k0, (e.k_in - k0).abs(), e.speed_in, e.v_out, (e.speed_in - e.v_out).abs() / e.v_out, e.refl_split.iter().map(|x| format!("{:.4}:{:.3e}", x.0, x.1)).collect::<Vec<_>>()
        );
        rs.push(r.1);
        rp.push(1.0 / e.n_roots.0 as f64);
    }
    let rb = rs.iter().sum::<f64>() / rs.len() as f64;
    let rpred = rp.iter().sum::<f64>() / rp.len() as f64;
    println!("PE2 R_bar {:.6} R_pred {:.6} difference {:+.6} (window 0.2) over {} pairs", rb, rpred, rb - rpred, rs.len());
    let br = if rb > rpred + 0.2 {
        "ENTER-TURNS"
    } else if rb < rpred - 0.2 {
        "ENTER-PASSES"
    } else {
        "ENTER-HAAR"
    };
    println!("BRANCH PE2 {}", br);
}

pub fn sym(c: &Ctx) {
    let u = u_list();
    let rows = table_rows();
    let mx = max_over(c, |k| delta3(k).abs());
    println!("SYM modes {} (lattice 32, 16, 1e5 random at seed {:#x}); max |Delta_3| {:.10}", sym_modes().len(), SEED, mx);
    let mut res = Vec::new();
    for r in &rows {
        let x = row_res(c, r);
        println!("SYMROW {} ({}) D_comm {:.6e} D_anti {:.6e} D_unit {:.6e} [{}] D_spec12 {:.6e} D_spec24 {:.6e}", r.name, if r.anti { "antiunitary" } else { "unitary" }, x.d_comm, x.d_anti, x.d_unit, x.unit_name, x.d_spec12, x.d_spec24);
        res.push((r.name.clone(), x));
    }
    let get = |n: &str| &res.iter().find(|x| x.0 == n).unwrap().1;
    // SYM-CHECK
    let tol = 1e-13;
    let mut off = Vec::new();
    if get("PC_adj").d_comm > tol {
        off.push("PC_adj");
    }
    if get("TP").d_anti > tol {
        off.push("TP");
    }
    if get("TC_adj").d_anti > tol {
        off.push("TC_adj");
    }
    for n in ["T", "P", "C_adj", "TPC_adj"] {
        let x = get(n);
        if x.d_comm < 2.0 * mx - tol || x.d_anti < 2.0 * mx - tol {
            off.push(n);
        }
    }
    println!("BRANCH SYM-CHECK {}", if off.is_empty() { "CHECK-AS-A".to_string() } else { format!("CHECK-OFF (B0): {:?}", off) });
    // SYM-A
    let gs = group_count(c);
    let cnt = gs.iter().filter(|(_, d)| *d <= 1e-13).count();
    let extra: Vec<&SPerm> = gs.iter().filter(|(g, d)| *d <= 1e-13 && !g.in_g12()).map(|(g, _)| g).collect();
    for (g, d) in &gs {
        println!("GROUP {} det {:+} G12 {} mirror {} max|cos w(gk) - cos w(k)| {:.3e}", g.name(), g.det(), g.in_g12(), g.is_named_mirror(), d);
    }
    let named = extra.len() == 12 && extra.iter().all(|g| g.is_named_mirror());
    println!("BRANCH SYM-A {}", if cnt == 24 && named { "SYM-24".to_string() } else if cnt == 12 { "SYM-12".to_string() } else { format!("SYM-OTHER: count {} extra {:?}", cnt, extra.iter().map(|g| g.name()).collect::<Vec<_>>()) });
    // SYM-C
    let csr = get("C_s");
    let cs = cs_list();
    let d_cs_cadj = max_over(c, |k| mdist(&eval(&cs, k), &eval(&cadj_list(&u), k)));
    let d_cs_minus = max_over(c, |k| mdist(&eval(&cs, k), &eval(&u, neg3(k))));
    let c1 = csr.d_unit > 1e-13;
    let c2 = csr.d_spec24 <= 1e-13;
    let c3 = d_cs_minus >= 2.0 * mx - 1e-13;
    println!("SYM-C D_unit(C_s) {:.6e} D_spec24(C_s) {:.3e} max|C_s(U)(k) - U(-k)| {:.6e} (2 max|Delta_3| {:.6e}) |C_s - C_adj| {:.6e}", csr.d_unit, csr.d_spec24, d_cs_minus, 2.0 * mx, d_cs_cadj);
    let bc = if d_cs_cadj <= 1e-13 {
        "C-ONE (B0)".to_string()
    } else if c1 && c2 && c3 {
        "C-SPLIT".to_string()
    } else if c1 && c2 {
        "C-SPLIT-SPECTRUM-ONLY".to_string()
    } else {
        format!("(no listed branch) clauses {} {} {}", c1, c2, c3)
    };
    println!("BRANCH SYM-C {}", bc);
    // SYM-RV
    let frame = max_over(c, |k| ORD.iter().map(|o| { let f = frame_list_p(*o); mdist(&madj(&eval(&f, k)), &eval(&cadj_list(&f), k)) }).fold(0.0, f64::max));
    let ui = inv_list(&u);
    let tu = t_list(&u);
    let ms = sym_modes();
    let mut fix_g = std::collections::BTreeSet::new();
    let mut fix_g0 = std::collections::BTreeSet::new();
    let mut to_inv = Vec::new();
    let mut cs_to_t = Vec::new();
    for g in all_sperms() {
        let vg = spin_of(&g);
        for j in 0..15 {
            let screen = |tgt: &List, src: &List| -> bool { ms.iter().take(64).all(|&k| mdist(&vset_apply(&g, &vg, j, src, k), &eval(tgt, k)) <= 1e-9) };
            if screen(&u, &u) && max_over(c, |k| mdist(&vset_apply(&g, &vg, j, &u, k), &eval(&u, k))) <= 1e-13 {
                fix_g.insert(g.name());
                if j == 0 {
                    fix_g0.insert(g.name());
                }
            }
            if screen(&ui, &u) && max_over(c, |k| mdist(&vset_apply(&g, &vg, j, &u, k), &eval(&ui, k))) <= 1e-13 {
                to_inv.push(format!("{} recut {}", g.name(), j));
            }
            if screen(&tu, &cs) && max_over(c, |k| mdist(&vset_apply(&g, &vg, j, &cs, k), &eval(&tu, k))) <= 1e-13 {
                cs_to_t.push(format!("{} recut {}", g.name(), j));
            }
        }
    }
    println!("SYM-RV frame statement |F_r^-1 - C_adj(F_r)| {:.2e}; V[U] = U for {} signed permutations ({} with no re-cut): {:?}; V[U] = U^-1: {:?}; T(U) = V[C_s(U)]: {:?}", frame, fix_g.len(), fix_g0.len(), fix_g, to_inv, cs_to_t);
    let rv = if frame > 1e-13 {
        "RV-FRAME-OFF (B0)".to_string()
    } else if to_inv.is_empty() && cs_to_t.is_empty() {
        "RV-FRAME-ONLY".to_string()
    } else {
        format!("RV-FIXED-V: {:?} {:?}", to_inv, cs_to_t)
    };
    println!("BRANCH SYM-RV {}", rv);
    // the table of 10.5
    let pats = &c.pats;
    let np_odd = pats.iter().filter(|p| delta3(p.k).abs() > 1e-9).count();
    let pairs = non_edge_pairs(pats);
    let mut cross = [[0usize; 2]; 2];
    for &(pi, a) in &pairs {
        let z = (delta3(pats[pi].k).abs() <= 1e-9) as usize;
        let rr = reflected_roots(pats[pi].k, a);
        cross[z][rr.retrace as usize] += 1;
    }
    let pz = cross[1][0] + cross[1][1];
    println!("TABLE 10.5: held patterns with omega(-k) != omega(k): {} of {}; non-edge pairs with Delta_3 = 0: {} of {} ({:.4}); root-table retrace verdict by Delta_3 = 0 / != 0: retrace {} / {}, no retrace {} / {}", np_odd, pats.len(), pz, pairs.len(), pz as f64 / pairs.len() as f64, cross[1][1], cross[0][1], cross[1][0], cross[0][0]);
    let tband = max_over(c, |k| (cos_om(&eval(&tu, k)) - cos_om(&eval(&u, k))).abs());
    println!("TABLE 10.5: the reversed beat's band price max |cos w_T - cos w| {:.2e} (S2, bar 1e-13)", tband);
    // T-CHECK
    let mut worst = 0.0f64;
    let mut read = 0;
    let mut skipped = 0;
    let mut bad = Vec::new();
    for p in pats.iter() {
        let m = p.m32;
        let g: Vec<f64> = (0..15).map(|s| holon_closure::held_charge::g_exact(m, s).map(|x| x.to_f64()).unwrap_or(f64::NAN)).collect();
        let phi: f64 = g.iter().sum();
        if g.iter().any(|x| x.is_nan()) || phi.abs() < 1e-300 {
            skipped += 1;
            continue;
        }
        for pl in 0..=15usize {
            let cum_t: f64 = -(1..=pl).map(|j| g[15 - j]).sum::<f64>();
            let ft = cum_t / (-phi);
            let fw = holon_closure::held_charge::x_exact(m, 15 - pl).unwrap().to_f64();
            let dev = (ft - (1.0 - fw)).abs();
            let barv = if phi.abs() >= 1e-2 { 1e-12 } else { 1e-12 * 1e-2 / phi.abs() };
            worst = worst.max(dev);
            read += 1;
            if dev > barv {
                bad.push(format!("{:?} p {} dev {:.2e}", m, pl, dev));
            }
        }
    }
    println!("T-CHECK per pattern and place: {} reads, {} patterns with Phi = 0 skipped, largest |F^T(p) - (1 - F(15 - p))| {:.2e}; the lattice-wide words are not read (held_charge.rs reads no reversed beat; section 9 item 9 allows the per-pattern check from cum)", read, skipped, worst);
    println!("BRANCH T-CHECK {}", if bad.is_empty() && read > 0 { "T-CHECK-MET".to_string() } else { format!("T-CHECK-OFF (B0): {:?}", bad) });
}

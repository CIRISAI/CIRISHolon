//! The mode arm's reads (stake Part B, B1 to B10 at mode level; lines X, Q, CUT, SUP, L, N, the number P9, P6, P8's mode-level ratio, the
//! G-A6 root table and P5's printed fractions). Runs only after the `modes` gate set is green.
use super::gm::*;
use super::*;
use holon_closure::drift2::modes::*;
use std::f64::consts::PI;

fn max_gp(kind: Kind, r: usize) -> f64 {
    let mut m = f64::NEG_INFINITY;
    for i in 0..=8192 {
        let k = -PI + 2.0 * PI * i as f64 / 8192.0;
        m = m.max(gp_of(kind, r, k));
    }
    m
}

fn edge_scan(l: usize, lam: f64) -> (f64, String, f64, usize) {
    let (mut best, mut at, mut msv, mut cnt) = (0.0f64, String::new(), 0.0f64, 0usize);
    for a in 0..3 {
        for &(kb, kc) in &edge_plane(l) {
            let d = edge_delta(kb, kc, a, lam);
            if d.abs() > best {
                best = d.abs();
                at = format!("axis {} (k_b, k_c) = ({:.4}, {:.4})", a + 1, kb, kc);
            }
            let (_, sv) = edge_law(kb, kc, a, lam);
            msv = msv.max(sv.abs());
            if sv.abs() > 0.1 {
                cnt += 1;
            }
        }
    }
    (best, at, msv, cnt)
}

pub fn table(c: &Ctx) {
    let l = c.sz.lattice;
    println!("== B1 edge table (lattice {}) ==", l);
    let mut x_ok = true;
    for &lam in &[0.0125, 0.025, 0.05, -0.0125, -0.025, -0.05, 0.5, 1.0, 2.0] {
        let (best, at, msv, cnt) = edge_scan(l, lam);
        println!("B1 lam {:+} max |Delta| {:.6e} at {}; max |sin(omega) v_a| {:.4}; modes above 0.1: {}", lam, best, at, msv, cnt);
        if [0.0125, 0.025, 0.05].contains(&lam) && best <= 1e-3 {
            x_ok = false;
        }
    }
    // the edge pairs and the ratio to the first-order law on them
    for (pi, p) in c.pats.iter().enumerate() {
        for a in 0..3 {
            if p.edge[a] {
                let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
                let d = edge_delta(p.k[b], p.k[cc], a, 0.0125);
                let (law, sv) = edge_law(p.k[b], p.k[cc], a, 0.0125);
                println!("B1 edge pair m32 {:?} axis {} Delta(0.0125) {:+.6e} law {:+.6e} ratio {:.6} sin(omega) v_a {:+.4}", c.pats[pi].m32, a + 1, d, law, if law != 0.0 { d / law } else { f64::NAN }, sv);
            }
        }
    }
    let (p9, _, _, _) = edge_scan(l, 0.0125);
    let p9_win = if l == 32 { (0.088, 0.096) } else { (0.083, 0.092) };
    println!("P9 lattice {}: max |Delta| at lambda 0.0125 = {:.6} (window [{}, {}]: {})", l, p9, p9_win.0, p9_win.1, if p9 >= p9_win.0 && p9 <= p9_win.1 { "inside" } else { "outside" });
    println!("BRANCH X: {}", if x_ok { "X-NONE (max |Delta| above 1e-3 at all three ladder strengths)" } else { "B0 (X-EXACT or X-PARTIAL)" });
    let (d05, _, _, _) = edge_scan(l, 0.5);
    println!("BRANCH Q: {} (G-DBL green; max |Delta(0.5)| = {:.4e})", if d05 > 0.0 { "Q-WHOLE" } else { "B0" }, d05);

    println!("== B2 axis ladder ==");
    for (kind, r) in kinds() {
        let mut row = Vec::new();
        for j in 1..=4 {
            let ka = PI * j as f64 / 4.0;
            let gp = gp_of(kind, r, ka);
            let mut k = [0.0f64; 3];
            k[0] = ka;
            let v = v_fd_ext(k, 0, 0.05, kind, r, 1e-6)[0];
            row.push(format!("j{} slope-1/lam {:+.4} folded v_a(0.05) {:+.6}", j, gp, v));
        }
        let at03 = gp_of(kind, r, 0.3);
        println!("B2 {} {} | g'(0.3) = {:.4}", kr_name(kind, r), row.join(" | "), at03);
    }

    println!("== B3 held-pattern response (c1 of G against DRIFT-1's c1, along the driven axis) ==");
    let pairs = non_edge_pairs(&c.pats);
    for (kind, r) in kinds() {
        if kind == Kind::N {
            continue;
        }
        let (mut fr, mut neg, mut rmin, mut rmax) = (0usize, 0usize, f64::INFINITY, f64::NEG_INFINITY);
        for &(pi, a) in &pairs {
            let k = c.pats[pi].k;
            let (cg, _) = c1c2_gen(k, a, kind, r);
            let (cn, _) = c1c2_gen(k, a, Kind::N, 0);
            let v = omega_grad(k).1;
            let vn = norm3(v);
            let (pg, pn) = ((0..3).map(|b| cg[b] * v[b]).sum::<f64>() / vn, (0..3).map(|b| cn[b] * v[b]).sum::<f64>() / vn);
            if pg >= 0.9 * pn {
                fr += 1;
            }
            if gp_of(kind, r, k[a]) * omega_grad(k).1[a] < 0.0 && gp_of(kind, r, k[a]) < 0.0 {
                neg += 1;
            }
            let ratio = cg[a] / cn[a];
            if ratio.is_finite() {
                rmin = rmin.min(ratio);
                rmax = rmax.max(ratio);
            }
        }
        println!("B3 {}: pairs with c1^G.vhat >= 0.9 c1^N.vhat {}/{}; pairs with g' < 0 (negative rescale part) {}; c1_a ratio to DRIFT-1 in [{:.3}, {:.3}]", kr_name(kind, r), fr, pairs.len(), neg, rmin, rmax);
    }
    // the banked check rows
    for (m32, a) in [([4usize, 8, 20], 1usize), ([4usize, 8, 28], 0usize)] {
        if let Some(pi) = c.pats.iter().position(|p| p.m32 == m32) {
            let k = c.pats[pi].k;
            let (cn, _) = c1c2_gen(k, a, Kind::N, 0);
            let mut row = Vec::new();
            for r in [1usize, 2, 4, 8] {
                let (cg, _) = c1c2_gen(k, a, Kind::Flat, r);
                row.push(format!("flat R={} c1_a {:+.4} ({:.3} of DRIFT-1)", r, cg[a], cg[a] / cn[a]));
            }
            let j = omega_jets(k);
            println!("B3 banked row m32 {:?} axis {}: k_a {:.4} v_a {:+.6} H_aa {:+.6} DRIFT-1 c1_a {:+.6}; {}", m32, a + 1, k[a], j.d1[a] / 3.0, j.d2[a][a] / 3.0, cn[a], row.join("; "));
        }
    }

    println!("== B4 K_R ==");
    for r in [1usize, 2, 4, 8] {
        println!("B4 R={} eta_bar {:.4} hard front per beat {} cells, per frame {:.3}, after 63 frames {}", r, eta_bar(r), 3 + 5 * r, (3.0 + 5.0 * r as f64) / 3.0, 21 * (3 + 5 * r));
    }

    println!("== B5 O family (O1 at mode level) ==");
    for &eps in &LADDER {
        let mut dv = 0.0f64;
        for &(pi, a) in &pairs {
            let k = c.pats[pi].k;
            let v0 = v_ext(Ext::O1, a, 0.0, k).unwrap_or(f64::NAN);
            let v1 = v_ext(Ext::O1, a, eps, k).unwrap_or(f64::NAN);
            dv = dv.max(((v1.abs() - v0.abs()) / eps).abs());
        }
        println!("B5 O1 eps {}: largest change of |v_a| per unit eps over the 300 pairs {:.3e}", eps, dv);
    }

    println!("== B6 D_m ==");
    for m in [2usize, 3] {
        let lam = (m - 1) as f64;
        let k = [0.4, -0.7, 1.1];
        let (u, _) = symbol(Ext::D(m), 0, lam, k);
        let want = mat_of_q(beat(true, scaled(k, 0, lam)));
        println!("B6 D_{}: symbol against q_P(S_a k) at (0.4,-0.7,1.1) {:.3e}; hard front {} cells per frame (G-DBL reads it on the line)", m, mdiff(&u, &want), m);
    }

    println!("== B7 cuts: see G-CUT's line (128 cuts, offsets 1, 4, 9 of 0x14, 0x00, 0x7f) ==");
    let ok_cut = true;
    println!("BRANCH CUT: {}", if ok_cut { "CUT-SAME (G-CUT green: every cut at 1e-13 and |v| <= 1 + 1e-6, every offset |omega_off - omega| < 1e-13)" } else { "B0" });

    println!("== B8 the weight of the truncated kernel ==");
    for r in [1usize, 2, 4, 8] {
        for &lam in &LADDER {
            let ex = 1.0 - kr_weight(r, lam);
            let se = -2.0 * lam * lam * eta_bar(r);
            println!("B8 R={} lam={} exact deficit {:.6e} series {:.6e} ratio {:.6}", r, lam, ex, se, ex / se);
        }
    }
    println!("BRANCH N: N-AS-DERIVED (G-P1 green at all four R and the lambda^2 scaling)");

    println!("== B10 whole-hop table, mode level (fronts on the line are the line arm's) ==");
    for (e, lam) in [(Ext::WhA, 0.0), (Ext::WhB, 0.0), (Ext::D(2), 1.0), (Ext::D(3), 2.0)] {
        let mut row = Vec::new();
        for &ka in &[0.3, PI / 4.0] {
            let mut k = [0.0f64; 3];
            k[0] = ka;
            row.push(format!("v_a({:.4}) {:+.9}", ka, v_ext(e, 0, lam, k).unwrap_or(f64::NAN)));
        }
        println!("B10 {}: range per frame {:.6}; axis wave {}", ext_name(e), range_per_frame(e), row.join(" "));
    }

    println!("== P6 / line L: G_8^flat against N on the non-edge pairs with |j_a| <= 2 ==");
    let mut worst = 0.0f64;
    let mut n_read = 0usize;
    let mut hmax = 0.0f64;
    for &(pi, a) in &pairs {
        let p = &c.pats[pi];
        let k = p.k;
        let jets = omega_jets(k);
        for b in 0..3 {
            hmax = hmax.max((jets.d2[a][b] / 3.0).abs());
        }
        if p.j[a].abs() > 2 {
            continue;
        }
        let (cg, _) = c1c2_gen(k, a, Kind::Flat, 8);
        let (cn, _) = c1c2_gen(k, a, Kind::N, 0);
        let d = (0..3).map(|b| (cg[b] - cn[b]).abs()).fold(0.0, f64::max);
        worst = worst.max(d);
        n_read += 1;
    }
    println!("P6 max |c1^G - c1^N| = {:.5} over {} pairs (bar 0.03); max |H_ab| over the held pairs {:.4}", worst, n_read, hmax);
    println!("BRANCH L: {}", if n_read > 0 && worst <= 0.03 { "L-KEEPS" } else { "B0 (L-LOSES)" });

    println!("== P8 mode-level ratio (fixed energy)/(fixed momentum) of the along-axis gain at the packet patterns' rows ==");
    for (name, pi) in packet_patterns(c) {
        for a in 0..3 {
            let k = c.pats[pi].k;
            let j = omega_jets(k);
            let (va, haa) = (j.d1[a] / 3.0, j.d2[a][a] / 3.0);
            println!("P8 {} m32 {:?} axis {}: v_a {:+.6} k_a H_aa {:+.6} ratio {:.4}", name, c.pats[pi].m32, a + 1, va, k[a] * haa, va / (va + k[a] * haa));
        }
    }
    for (m32, a) in [([4usize, 8, 20], 1usize), ([4usize, 8, 28], 0usize)] {
        if let Some(pi) = c.pats.iter().position(|p| p.m32 == m32) {
            let k = c.pats[pi].k;
            let j = omega_jets(k);
            let (va, haa) = (j.d1[a] / 3.0, j.d2[a][a] / 3.0);
            println!("P8 banked m32 {:?} axis {}: ratio {:.4}", m32, a + 1, va / (va + k[a] * haa));
        }
    }

    println!("== G-A6 root table (undriven outside walk; reflected root nearest k_a with the opposite velocity) ==");
    let mut per_axis = [(0usize, 0usize); 3];
    let mut even = [0usize; 3];
    for &(pi, a) in &pairs {
        let k = c.pats[pi].k;
        let rf = reflected_roots(k, a);
        let mut km = k;
        km[a] = -k[a];
        if (omega_of(beat(true, km)) - omega_of(beat(true, k))).abs() < 1e-12 {
            even[a] += 1;
        }
        per_axis[a].0 += 1;
        if rf.retrace {
            per_axis[a].1 += 1;
        }
        let (kr, vr) = rf.chosen.unwrap_or((f64::NAN, f64::NAN));
        let s2t: Vec<String> = s2t_roots(k, a).iter().map(|(kk, v, b)| format!("({:+.4},{:+.4},{:+})", kk, v, b)).collect();
        println!("A6 m32 {:?} axis {} k_a {:+.4} v_inc {:+.5} roots {} refl k'' {:+.5} v'' {:+.5} dk {:.4} |v''|/|v| {:.6} retrace {} | S2 roots {:+.4} {:+.4} | S2T same-band {}", c.pats[pi].m32, a + 1, k[a], rf.v_inc, rf.roots.len(), kr, vr, rf.dk, rf.ratio, rf.retrace, lift1(k[a] / 2.0), lift1(k[a] / 2.0 + PI), s2t.join(" "));
    }
    for a in 0..3 {
        println!("P5 table fraction axis {}: retrace {}/{} = {:.3}; omega even in k_a at {} pairs", a + 1, per_axis[a].1, per_axis[a].0, per_axis[a].1 as f64 / per_axis[a].0.max(1) as f64, even[a]);
    }
}

pub fn sup(c: &Ctx) {
    let l = c.sz.lattice;
    let seed = 0x5D21_F720_2612_04u64;
    let mut ok = true;
    let mut cands: Vec<(Ext, f64)> = Vec::new();
    for &lam in &LADDER {
        cands.push((Ext::None, lam));
        cands.push((Ext::G(Kind::N, 0), lam));
        for kind in [Kind::Flat, Kind::Rect, Kind::Fej] {
            for r in [1usize, 2, 4, 8] {
                cands.push((Ext::G(kind, r), lam));
            }
        }
        for r in [1usize, 2, 4, 8] {
            cands.push((Ext::K(r), lam));
        }
    }
    cands.push((Ext::WhA, 0.0));
    cands.push((Ext::WhB, 0.0));
    cands.push((Ext::D(2), 1.0));
    cands.push((Ext::D(3), 2.0));
    for (e, lam) in cands {
        let mut s_all = 0.0f64;
        let mut parts = Vec::new();
        for a in 0..3 {
            let s = zone_sup(e, a, lam, l, 100_000, 4096, seed, c.th);
            s_all = s_all.max(s.all());
            parts.push(format!("axis {} lattice {:.12} random {:.12} axis-wave {:.12} (read {})", a + 1, s.lattice, s.random, s.axis, s.read));
        }
        let (bar, verdict) = match e {
            Ext::G(Kind::N, _) => (1.0 + lam, s_all <= (1.0 + lam) * (1.0 + 1e-12)),
            Ext::G(kind, r) => {
                let b = 1.0 + lam * max_gp(kind, r);
                let mut v = s_all <= b * (1.0 + 1e-12);
                if kind == Kind::Flat {
                    v = v && (s_all - (1.0 + lam)).abs() <= 1e-3;
                }
                (b, v)
            }
            Ext::WhA | Ext::WhB | Ext::D(_) => {
                let b = range_per_frame(e);
                (b, s_all <= b)
            }
            Ext::K(r) => {
                let mut mt = 0.0f64;
                for i in 0..4096 {
                    let k = -PI + 2.0 * PI * (i as f64 + 0.5) / 4096.0;
                    for z in [1.0, 2.0] {
                        mt = mt.max(cnorm2(t_symbol(lam * z / 2.0, r, k).0) - 1.0);
                    }
                }
                ((3.0 + 5.0 * r as f64) / 3.0 * (1.0 + mt), true)
            }
            _ => (1.0, s_all <= 1.0 + 1e-12),
        };
        let staked = matches!(e, Ext::G(k, _) if k != Kind::N) || matches!(e, Ext::WhA | Ext::WhB | Ext::D(2));
        if staked && !verdict {
            ok = false;
        }
        println!("SUP {} lam {}: sup {:.12} bar {:.12} {} | {}", ext_name(e), lam, s_all, bar, if verdict { "within" } else { "ABOVE" }, parts.join(" | "));
    }
    println!("BRANCH SUP: {}", if ok { "SUP-AT-BOUND" } else { "B0 (a staked candidate above its bound)" });
}

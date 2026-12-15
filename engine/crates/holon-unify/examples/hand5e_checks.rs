//! HAND-5 electron: the referee's gates on its matrices (`engine/kernel/SPEC_HAND5_ELECTRON.md` section 7: H5E-G2, G3, G4, G5,
//! G6, G9, and the referee's plants). Usage: `hand5e_checks [g2|g3|g4|g5|g6|g9|carrier|all]`. Reads the fixed point files of
//! `conformance/unify/hand5_runs/`. Prints `GATE <tag> PASS|FAIL <numbers>` lines.

use holon_unify::hand5::{Carrier, Plant5, M4};
use holon_unify::hand5e::{frame_read_slot, frame_read_w, first_frame_own, once_w_own, first_frame_both, kb_gamma, once_w, per_hop_first_form, per_hop_w_form, per_hop_first, per_hop_w, half_gap4, one_sided_slot, one_sided_w, MirrorKind, per_frame_factor, per_frame_w, beat_started_at, route_r_abs, route_r_g, sigma_closed_c, sigma_ref_w, Elec, PlantE, G2B_ROUNDINGS};
use holon_unify::lorentz::{C, M2};
use holon_unify::lorentz3::{beat_list, beat_rev_list, sigma_total_band, vs_of, walk_matrix, PlantOpts};

fn runs_dir() -> std::path::PathBuf {
    std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../conformance/unify/hand5_runs")
}

fn read_pts(name: &str) -> Vec<Vec<f64>> {
    let t = std::fs::read_to_string(runs_dir().join(name)).expect(name);
    t.lines().filter(|l| !l.starts_with('#') && !l.trim().is_empty()).map(|l| l.split_whitespace().map(|x| x.parse().unwrap()).collect()).collect()
}

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
    fn dir(&mut self) -> [f64; 3] {
        loop {
            let v = [self.s(1.0), self.s(1.0), self.s(1.0)];
            let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            if n > 0.2 && n <= 1.0 {
                return [v[0] / n, v[1] / n, v[2] / n];
            }
        }
    }
}

/// `s(l) = (1/2) Re tr U(l/2)`; the first band `F` is `s > 0` around the origin.
fn sval(l: [f64; 3]) -> f64 {
    vs_of(walk_matrix(&beat_list(), [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).1
}
fn fold(n: [f64; 3]) -> f64 {
    let mut r = 0.0;
    while sval([r * n[0], r * n[1], r * n[2]]) > 0.0 {
        r += 0.01;
    }
    let (mut a, mut b) = (r - 0.01, r);
    for _ in 0..60 {
        let m = 0.5 * (a + b);
        if sval([m * n[0], m * n[1], m * n[2]]) > 0.0 { a = m } else { b = m }
    }
    a
}
fn pts_in_f(seed: u64, n: usize) -> Vec<[f64; 3]> {
    let mut g = Lcg(seed);
    (0..n)
        .map(|_| {
            let d = g.dir();
            let r = g.u() * fold(d);
            [r * d[0], r * d[1], r * d[2]]
        })
        .collect()
}

fn rel(a: &M4, b: &M4) -> f64 {
    a.sub(b).maxnorm() / b.maxnorm().max(1.0)
}

fn block(m: &M4, b: usize) -> M2 {
    let mut r = M2::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r.m[i][j] = m.m[2 * b + i][2 * b + j];
        }
    }
    r
}
fn rel2(a: &M2, b: &M2) -> f64 {
    let d = a.sub(*b);
    let mx = |x: &M2| (0..2).flat_map(|i| (0..2).map(move |j| (i, j))).map(|(i, j)| x.m[i][j].norm2().sqrt()).fold(0.0, f64::max);
    mx(&d) / mx(b).max(1.0)
}

/// Amendment 1 section 3: (a) the thing block against Route R on P, and g at the scaled bar; (b) the mirror block against Route R
/// on the reversed list at (-p, -l).
fn g2_with(pl: PlantE, quiet: bool) -> (f64, f64, f64) {
    let e = Elec::new(0.0, pl, false);
    let po = PlantOpts::default();
    let (f, r) = (beat_list(), beat_rev_list());
    let mut pts: Vec<[f64; 3]> = read_pts("points_gw1.txt").iter().map(|v| [v[0], v[1], v[2]]).collect();
    pts.extend(pts_in_f(0x4835_2029, 256));
    let (mut wa, mut wb, mut wg) = (0.0f64, 0.0f64, 0.0f64);
    for l in &pts {
        let mut cases: Vec<(f64, [f64; 3])> = vec![(1.0, [0.0; 3]), (1.0 + 1e-3, [0.0; 3]), (1.0 - 1e-3, [0.0; 3])];
        for j in 0..3 {
            let mut p = [0.0; 3];
            p[j] = 1e-3;
            cases.push((1.0, p));
        }
        for (z, p) in cases {
            let s4 = e.sigma(z, p, *l);
            wa = wa.max(rel2(&block(&s4, 0), &sigma_total_band(&f, z, p, *l, &po)));
            let (pm, lm) = ([-p[0], -p[1], -p[2]], [-l[0], -l[1], -l[2]]);
            let rb = sigma_total_band(&r, z, pm, lm, &po);
            // amendment 2 section 3: per entry, |difference| / max(n 2^-52 S + 2 dw S_w, 1e-12 max(1, |Sigma|))
            let ab = route_r_abs(&r, z, pm, lm);
            let mb = block(&s4, 1);
            let mx = (0..2).flat_map(|i| (0..2).map(move |j| (i, j))).map(|(i, j)| rb.m[i][j].norm2().sqrt()).fold(0.0, f64::max);
            let floor = 1e-12 * mx.max(1.0);
            let mut x = 0.0f64;
            for i in 0..2 {
                for j in 0..2 {
                    let bar = (G2B_ROUNDINGS * f64::EPSILON * ab.s[i][j] + 2.0 * ab.dw * ab.sw[i][j]).max(floor);
                    x = x.max((mb.m[i][j] - rb.m[i][j]).norm2().sqrt() / bar);
                }
            }
            if x > wb && std::env::var("H5E_WHERE").is_ok() {
                println!("  G2(b) new worst {:.3e} of the bar at z={} p={:?} |l|={:.3e} |Sigma|={:.3e} S00={:.3e} dw={:.3e} Sw00={:.3e} absdiff={:.3e}",
                    x, z, p, (l[0]*l[0]+l[1]*l[1]+l[2]*l[2]).sqrt(), mx, ab.s[0][0], ab.dw, ab.sw[0][0], rel2(&mb, &rb) * mx.max(1.0));
            }
            wb = wb.max(x);
        }
        if !quiet {
            let (a, b, sa, sb) = e.derivative(*l, 1.0);
            let (hz, hp) = e.steps(*l, 1.0);
            let rr = route_r_g(*l);
            for j in 0..3 {
                wg = wg.max((a + b[j] - rr[j]).abs() / (1e-12 * (sa / hz + sb[j] / (3.0 * hp))));
            }
        }
    }
    (wa, wb, wg)
}

/// G2(b) at one point for the unplanted and the MIRORD electron: |difference| and bar per entry (amendment 2's table).
fn g2_at() {
    let l = [-0.0007554055628220929, -0.0036451118089283236, 0.0018236134291767985];
    let po = PlantOpts::default();
    let r = beat_rev_list();
    for (z, p) in [(1.0, [0.0, 0.001, 0.0]), (1.0, [0.0, 0.0, 0.0])] {
        let (pm, lm) = ([-p[0], -p[1], -p[2]], [-l[0], -l[1], -l[2]]);
        let rb = sigma_total_band(&r, z, pm, lm, &po);
        let ab = route_r_abs(&r, z, pm, lm);
        let mx = (0..2).flat_map(|i| (0..2).map(move |j| (i, j))).map(|(i, j)| rb.m[i][j].norm2().sqrt()).fold(0.0, f64::max);
        for (name, pl) in [("staked", PlantE::default()), ("MIRORD", PlantE { mirord: true, ..PlantE::default() })] {
            let mb = block(&Elec::new(0.0, pl, false).sigma(z, p, l), 1);
            let (mut wd, mut wbar, mut wr) = (0.0f64, 0.0f64, 0.0f64);
            for i in 0..2 {
                for j in 0..2 {
                    let bar = (G2B_ROUNDINGS * f64::EPSILON * ab.s[i][j] + 2.0 * ab.dw * ab.sw[i][j]).max(1e-12 * mx.max(1.0));
                    let d = (mb.m[i][j] - rb.m[i][j]).norm2().sqrt();
                    if d / bar > wr {
                        wr = d / bar;
                        wd = d;
                        wbar = bar;
                    }
                }
            }
            println!("  G2(b) at |l|=4.145e-3, z={}, p={:?}, |Sigma|={:.4e}: {} |difference| {:.4e}, bar {:.4e} (n 2^-52 S part {:.4e}, w part {:.4e}), ratio {:.4e}",
                z, p, mx, name, wd, wbar, G2B_ROUNDINGS * f64::EPSILON * ab.s[0][0], 2.0 * ab.dw * ab.sw[0][0], wr);
        }
    }
}

fn g2() -> bool {
    let (wa, wb, wg) = g2_with(PlantE::default(), false);
    let pa = wa <= 1e-12 && wg <= 1.0;
    let pb = wb <= 1.0;
    println!("GATE H5E-G2(a) {} lambda=0, 276 points x 6 (Z, p): thing block vs Route R on P worst {:.3e} (bar 1e-12 max(1,|v|)); g vs g_all worst {:.3e} of the scaled bar 1e-12 (SA/hz + SB/(3hp))",
        if pa { "PASS" } else { "FAIL" }, wa, wg);
    println!("GATE H5E-G2(b) {} lambda=0: mirror block vs Route R on beat_rev_list at (-p, -l): worst |difference| = {:.3e} of its bar max(n 2^-52 S + 2 dw S_w, 1e-12 max(1,|Sigma|)), n = {}", if pb { "PASS" } else { "FAIL" }, wb, G2B_ROUNDINGS);
    let (_, mb, _) = g2_with(PlantE { mirord: true, ..PlantE::default() }, true);
    let caught = mb > 1.0;
    println!("PLANT MIRORD {} H5E-G2(b) worst {:.3e} of the bar (must exceed 1)", if caught { "CAUGHT" } else { "MISSED" }, mb);
    let (_, w8, _) = g2_with(PlantE { pw8: true, ..PlantE::default() }, true);
    println!("  (reported) P-W8 on H5E-G2(b): {:.3e}", w8);
    pa && pb && caught
}

fn g3() -> bool {
    let pts = read_pts("points_gw3.txt");
    let mut g = Lcg(0x4835_3003);
    let mut ok = true;
    for rev in [false, true] {
        let e = Elec::new(1.0, PlantE::default(), rev);
        let mut worst = 0.0f64;
        for v in &pts {
            let c = [g.s(1.0), g.s(1.0), g.s(1.0)];
            worst = worst.max(e.ward_frames([v[3], v[4], v[5]], [v[0], v[1], v[2]], c));
        }
        let pass = worst < 1e-12;
        ok &= pass;
        println!("GATE H5E-G3 {} frame Ward, four runs, lambda=1, {} list: worst {:.3e} (bar 1e-12)", if pass { "PASS" } else { "FAIL" }, if rev { "reversed" } else { "P" }, worst);
    }
    for (name, pl) in [
        ("NOE", PlantE { noe: true, ..PlantE::default() }),
        ("P-W2", PlantE { undressed: true, ..PlantE::default() }),
    ] {
        // amendment 2 section 4: MIRORD's gate is G2(b) alone (a gauge-invariant chain; G3 cannot see it)
        let e = Elec::new(1.0, pl, false);
        let mut worst = 0.0f64;
        for v in &pts {
            worst = worst.max(e.ward_frames([v[3], v[4], v[5]], [v[0], v[1], v[2]], [0.3, -0.7, 0.4]));
        }
        let caught = worst > 1e-3;
        ok &= caught;
        println!("PLANT {} {} H5E-G3 residual {:.3e} (must exceed 1e-3)", name, if caught { "CAUGHT" } else { "MISSED" }, worst);
    }
    ok
}

fn g4() -> bool {
    let mut g = Lcg(0x4835_3004);
    let mut ok = true;
    let mut cases = Vec::new();
    for i in 0..100 {
        let lam = [0.0, 0.25, 1.0][i % 3];
        let l = [g.s(1.3), g.s(1.3), g.s(1.3)];
        let p = if i % 2 == 0 { [0.0; 3] } else { [g.s(0.02), g.s(0.02), g.s(0.02)] };
        let zb = if i % 4 < 2 { C::new(0.7, 0.0) } else { C::new(0.8, 0.15) };
        cases.push((lam, l, p, zb));
    }
    let mut worst = 0.0f64;
    for &(lam, l, p, zb) in &cases {
        let e = Elec::new(lam, PlantE::default(), false);
        worst = worst.max(rel(&sigma_closed_c(&e, zb, p, l), &sigma_ref_w(&e, zb, p, l, 1200)));
    }
    let pass = worst <= 1e-10;
    ok &= pass;
    println!("GATE H5E-G4 {} closed form vs time domain at 100 points: worst {:.3e} (bar 1e-10)", if pass { "PASS" } else { "FAIL" }, worst);
    for (name, pl) in [
        ("LEFTE0", PlantE { lefte0: true, ..PlantE::default() }),
        ("SWAPB", PlantE { swapb: true, ..PlantE::default() }),
        ("NOEPAIR", PlantE { noepair: true, ..PlantE::default() }),
    ] {
        let mut w = 0.0f64;
        for &(lam, l, p, zb) in cases.iter().filter(|c| c.0 > 0.0).take(20) {
            let e = Elec::new(lam, pl, false);
            w = w.max(rel(&sigma_closed_c(&e, zb, p, l), &sigma_ref_w(&e, zb, p, l, 1200)));
        }
        let caught = w > 1e-6;
        ok &= caught;
        println!("PLANT {} {} H5E-G4 worst {:.3e} (must exceed 1e-6)", name, if caught { "CAUGHT" } else { "MISSED" }, w);
    }
    ok
}

fn dirs26() -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in -1i32..=1 {
        for b in -1i32..=1 {
            for c in -1i32..=1 {
                if (a, b, c) != (0, 0, 0) {
                    let n = ((a * a + b * b + c * c) as f64).sqrt();
                    v.push([a as f64 / n, b as f64 / n, c as f64 / n]);
                }
            }
        }
    }
    v
}

fn g5() -> bool {
    let e1 = Elec::new(1.0, PlantE::default(), false);
    let e0 = Elec::new(0.0, PlantE::default(), false);
    let mut worst = f64::INFINITY;
    let mut dmax = [0.0f64; 2];
    for d in dirs26() {
        let dd = |r: f64| {
            let l = [r * d[0], r * d[1], r * d[2]];
            let (a, b) = (e1.g_all(l), e0.g_all(l));
            (0..3).map(|j| (a[j] - b[j]).abs()).fold(0.0, f64::max)
        };
        let (d3, d4) = (dd(1e-3), dd(1e-4));
        dmax[0] = dmax[0].max(d3);
        dmax[1] = dmax[1].max(d4);
        worst = worst.min((d3 / d4).ln() / 10f64.ln());
    }
    let pass = worst >= -1.5;
    println!("GATE H5E-G5 {} origin: slope of max_j |g(lam=1) - g(lam=0)| from r = 1e-3 to 1e-4, smallest over 26 directions = {:.4} (green at >= -1.5); max D(1e-3) = {:.3e}, D(1e-4) = {:.3e}",
        if pass { "PASS" } else { "FAIL" }, worst, dmax[0], dmax[1]);
    pass
}

/// The scalar's relation at several q and both signs (reported; the amendment's form under test).
fn g6_scan() {
    let pts = read_pts("points_gw8.txt");
    let e = Elec::new(1.0, PlantE::default(), false);
    let mut tz = M4::id();
    tz.m[2][2] = C::new(-1.0, 0.0);
    tz.m[3][3] = C::new(-1.0, 0.0);
    let mut tx = M4::ZERO;
    for s in 0..2 {
        tx.m[s][2 + s] = C::ONE;
        tx.m[2 + s][s] = C::ONE;
    }
    let a = tx.mul(&tz);
    let ai = tz.mul(&tx);
    for qm in [0.05, 0.005, 0.0005] {
        let (mut wm, mut wp, mut vmax) = (0.0f64, 0.0f64, 0.0f64);
        for (i, v) in pts.iter().take(200).enumerate() {
            let k = [v[0], v[1], v[2]];
            let mut q = [0.0; 3];
            q[i % 3] = qm;
            let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
            let vf = e.run_vertices(q, k, false);
            let vb = e.run_vertices([-q[0], -q[1], -q[2]], kq, false);
            let mut x = M4::ZERO;
            let mut y = M4::ZERO;
            for r in 0..4 {
                x = x.add(&vf[r][0]);
                y = y.add(&vb[r][0]);
            }
            let rhs = a.mul(&y).mul(&ai);
            wm = wm.max(x.adj().add(&rhs).maxnorm());
            wp = wp.max(x.adj().sub(&rhs).maxnorm());
            vmax = vmax.max(x.maxnorm());
        }
        println!("  G6 scalar scan q={:.0e}: |V^+ + A V A^-1| {:.3e}, |V^+ - A V A^-1| {:.3e}, max |V| {:.3e}", qm, wm, wp, vmax);
    }
}

fn g6_with(pl: PlantE) -> (f64, f64, f64) {
    let pts = read_pts("points_gw8.txt");
    let e = Elec::new(1.0, pl, false);
    let mut tz = M4::id();
    tz.m[2][2] = C::new(-1.0, 0.0);
    tz.m[3][3] = C::new(-1.0, 0.0);
    let mut tx = M4::ZERO;
    for s in 0..2 {
        tx.m[s][2 + s] = C::ONE;
        tx.m[2 + s][s] = C::ONE;
    }
    let a = tx.mul(&tz);
    let ai = tz.mul(&tx);
    let mut worst = 0.0f64;
    let mut worst_s = 0.0f64;
    let mut worst_w = 0.0f64;
    for (i, v) in pts.iter().enumerate() {
        let k = [v[0], v[1], v[2]];
        let w = e.w(k);
        worst_w = worst_w.max(tz.mul(&w).mul(&tz).sub(&tx.mul(&w.adj()).mul(&tx)).maxnorm());
        let mut q = [0.0; 3];
        q[i % 3] = 0.05;
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        let vf = e.run_vertices(q, k, false);
        let vb = e.run_vertices([-q[0], -q[1], -q[2]], kq, false);
        for f in 0..4 {
            let mut x = M4::ZERO;
            let mut y = M4::ZERO;
            for r in 0..4 {
                x = x.add(&vf[r][f]);
                y = y.add(&vb[r][f]);
            }
            // amendment 1 section 2: the scalar with the minus sign, the links with the plus sign
            let rhs = a.mul(&y).mul(&ai);
            if f == 0 {
                worst_s = worst_s.max(x.adj().add(&rhs).maxnorm());
            } else {
                worst = worst.max(x.adj().sub(&rhs).maxnorm());
            }
        }
    }
    (worst_w, worst_s, worst)
}

/// Amendment 2 section 2: at q = 5e-3 and 5e-4, the scalar's minus-sign residual at most K q (K = 3, derived), the plus-sign
/// residual above |V| at every point, the links within 1e-12 (also at q = 0.05). Returns (minus worst / (K q), plus worst
/// margin min(plus / |V|), links worst) over the points and both q.
fn g6_amend2(pl: PlantE) -> (f64, f64, f64, Vec<(f64, f64)>) {
    let pts = read_pts("points_gw8.txt");
    let e = Elec::new(1.0, pl, false);
    let mut tz = M4::id();
    tz.m[2][2] = C::new(-1.0, 0.0);
    tz.m[3][3] = C::new(-1.0, 0.0);
    let mut tx = M4::ZERO;
    for s in 0..2 {
        tx.m[s][2 + s] = C::ONE;
        tx.m[2 + s][s] = C::ONE;
    }
    let a = tx.mul(&tz);
    let ai = tz.mul(&tx);
    const K: f64 = 3.0;
    let (mut wm, mut wp, mut wl) = (0.0f64, f64::INFINITY, 0.0f64);
    let mut per_q = Vec::new();
    for qm in [5e-3, 5e-4, 5e-2] {
        let mut wmq = 0.0f64;
        for (i, v) in pts.iter().enumerate() {
            let k = [v[0], v[1], v[2]];
            let mut q = [0.0; 3];
            q[i % 3] = qm;
            let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
            let vf = e.run_vertices(q, k, false);
            let vb = e.run_vertices([-q[0], -q[1], -q[2]], kq, false);
            for f in 0..4 {
                let mut x = M4::ZERO;
                let mut y = M4::ZERO;
                for r in 0..4 {
                    x = x.add(&vf[r][f]);
                    y = y.add(&vb[r][f]);
                }
                let rhs = a.mul(&y).mul(&ai);
                if f == 0 {
                    if qm < 0.01 {
                        let m = x.adj().add(&rhs).maxnorm() / (K * qm);
                        wm = wm.max(m);
                        wmq = wmq.max(m * K * qm);
                        wp = wp.min(x.adj().sub(&rhs).maxnorm() / x.maxnorm());
                    }
                } else {
                    wl = wl.max(x.adj().sub(&rhs).maxnorm());
                }
            }
        }
        if qm < 0.01 {
            per_q.push((qm, wmq));
        }
    }
    (wm, wp, wl, per_q)
}

fn g6() -> bool {
    let (wm, wp, wl, pq) = g6_amend2(PlantE::default());
    let pass = wm <= 1.0 && wp > 1.0 && wl <= 1e-12;
    println!("GATE H5E-G6 {} (amendment 2) scalar minus-sign residual worst {:.4} of K q (K = 3) over q = 5e-3, 5e-4 [{:.4e} at {:e}, {:.4e} at {:e}]; plus-sign residual at least {:.4} |V|; links worst {:.3e} (bar 1e-12), 1000 points",
        if pass { "PASS" } else { "FAIL" }, wm, pq[0].1, pq[0].0, pq[1].1, pq[1].0, wp, wl);
    let (m8, _, _, pq8) = g6_amend2(PlantE { pw8: true, ..PlantE::default() });
    let caught = pq8.iter().all(|&(q, r)| r > 3.0 * q);
    println!("PLANT P-W8 {} H5E-G6 scalar minus-sign residual {:.4e} at {:e}, {:.4e} at {:e} ({:.1} of K q at worst; must exceed K q at both)",
        if caught { "CAUGHT" } else { "MISSED" }, pq8[0].1, pq8[0].0, pq8[1].1, pq8[1].0, m8);
    pass && caught
}

fn g7w() -> bool {
    let pts = read_pts("points_gw3.txt");
    let run = |pl: PlantE| {
        let e = Elec::new(1.0, pl, false);
        let mut w = 0.0f64;
        for v in &pts {
            for f in 0..4 {
                w = w.max(e.ward2([v[3], v[4], v[5]], [v[0], v[1], v[2]], f));
            }
        }
        w
    };
    let w = run(PlantE::default());
    let pass = w < 1e-12;
    println!("GATE H5E-G7w {} second-order Ward identity, lambda=1, 20 points x 4 fields: worst {:.3e} (bar 1e-12)", if pass { "PASS" } else { "FAIL" }, w);
    let w2 = run(PlantE { noe2: true, ..PlantE::default() });
    let caught = w2 > 1e-3;
    println!("PLANT NOE2 {} H5E-G7w worst {:.3e} (must exceed 1e-3)", if caught { "CAUGHT" } else { "MISSED" }, w2);
    pass && caught
}

fn g9() {
    let e = Elec::new(1.0, PlantE::default(), false);
    let mut g = Lcg(0x5e1f);
    println!("H5E-G9 the steps' self-check at 10 points of [-0.55, 0.55]^3, lambda = 1 (h against h/2), reported:");
    for _ in 0..10 {
        let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
        let (a1, b1, _, _) = e.derivative(l, 1.0);
        let (a2, b2, _, _) = e.derivative(l, 0.5);
        let r = |x: f64, y: f64| (x - y).abs() / x.abs().max(y.abs()).max(1e-300);
        println!("  l=({:+.4},{:+.4},{:+.4}) A={:+.12e} relA={:.1e} B=({:+.6e},{:+.6e},{:+.6e}) relB={:.1e},{:.1e},{:.1e}",
            l[0], l[1], l[2], a1, r(a1, a2), b1[0], b1[1], b1[2], r(b1[0], b2[0]), r(b1[1], b2[1]), r(b1[2], b2[2]));
    }
}

fn carrier() -> bool {
    let pts = read_pts("points_gw8.txt");
    let mut worst = 0.0f64;
    for lam in [0.0, 0.25, 1.0] {
        let e = Elec::new(lam, PlantE::default(), false);
        let c = Carrier::new(lam, Plant5::default(), false, false);
        for v in pts.iter().take(200) {
            let k = [v[0], v[1], v[2]];
            worst = worst.max(e.w(k).sub(&c.w(k)).maxnorm());
        }
    }
    let pass = worst <= 1e-13;
    println!("CHECK carrier {} the electron's chain W against hand5::Carrier's at 600 points: worst {:.3e}", if pass { "PASS" } else { "FAIL" }, worst);
    pass
}

/// Addendum 1: the carrier on the beat started at its second and third frame against the first with its axes turned.
fn cyc() -> bool {
    let pts = read_pts("points_gw1.txt");
    let t1 = |l: [f64; 3]| [l[1], l[2], l[0]];
    // the lists themselves: the beat started at frame f is beat_list() with every axis turned f places
    let b0 = beat_list();
    for f in 1..3usize {
        let bf = beat_started_at(f);
        let same = bf.iter().zip(b0.iter()).all(|(x, y)| x.axis == (y.axis + f) % 3 && x.alpha == y.alpha);
        println!("  the beat started at frame {}: axes [{}] = beat_list()'s turned {} place(s): {}", f + 1,
            bf.iter().map(|s| s.axis.to_string()).collect::<Vec<_>>().join(""), f, same);
    }
    let mut ok = true;
    for lam in [0.5, 0.0] {
        let e1 = Elec::new_with_list(lam, PlantE::default(), beat_started_at(0), false);
        let e2 = Elec::new_with_list(lam, PlantE::default(), beat_started_at(1), false);
        let e3 = Elec::new_with_list(lam, PlantE::default(), beat_started_at(2), false);
        let (mut w2, mut w3, mut wsym) = (0.0f64, 0.0f64, 0.0f64);
        println!("  lambda = {}: per point, residuals of g2_(j+1)(l) - g1_j(Tl) and g3_(j+2)(l) - g1_j(T^2 l) over (1 + |value|), max over j; and g1_(j+1)(l) - g1_j(Tl) (reported)", lam);
        for v in &pts {
            let l = [v[0], v[1], v[2]];
            let g1t = e1.g_all(t1(l));
            let g1tt = e1.g_all(t1(t1(l)));
            let g1 = e1.g_all(l);
            let g2 = e2.g_all(l);
            let g3 = e3.g_all(l);
            let (mut r2, mut r3, mut rs) = (0.0f64, 0.0f64, 0.0f64);
            for j in 0..3 {
                r2 = r2.max((g2[(j + 1) % 3] - g1t[j]).abs() / (1.0 + g1t[j].abs()));
                r3 = r3.max((g3[(j + 2) % 3] - g1tt[j]).abs() / (1.0 + g1tt[j].abs()));
                rs = rs.max((g1[(j + 1) % 3] - g1t[j]).abs() / (1.0 + g1t[j].abs()));
            }
            println!("    l=({:+.4},{:+.4},{:+.4})  second {:.3e}  third {:.3e}  first-start turned {:.3e}", l[0], l[1], l[2], r2, r3, rs);
            w2 = w2.max(r2);
            w3 = w3.max(r3);
            wsym = wsym.max(rs);
        }
        let pass = w2 <= 1e-12 && w3 <= 1e-12;
        ok &= pass;
        println!("CHECK addendum 1 {} lambda = {}: second start worst {:.3e}, third start worst {:.3e} (bar 1e-12 (1 + |value|)); the first start against itself turned, worst {:.3e} (reported)",
            if pass { "HOLDS" } else { "FAILS" }, lam, w2, w3, wsym);
    }
    ok
}

/// Draft HAND-7: the read on every frame. With the axes turned one place the carrier is the same carrier conjugated by one
/// frame. Every candidate form is tried and its worst residual printed (the one that holds is the identity).
fn turn7() {
    let pts = read_pts("points_gw8.txt");
    let r2 = {
        let mut r = M2::id().sc(C::new(0.5, 0.0));
        for a in 0..3 {
            r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
        }
        r
    };
    let mut r4 = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r4.m[i][j] = r2.m[i][j];
            r4.m[2 + i][2 + j] = r2.m[i][j];
        }
    }
    let r4d = r4.adj();
    let t = |k: [f64; 3]| [k[1], k[2], k[0]];
    let ti = |k: [f64; 3]| [k[2], k[0], k[1]];
    for lam in [1.0, 0.5] {
        let mut worst = [0.0f64; 8];
        let names = ["R W(Tk) R+ = W2 W W2^-1", "R W(Tk) R+ = W2^-1 W W2", "R W(Tk) R+ = W0 W W0^-1", "R W(Tk) R+ = W0^-1 W W0",
            "R+ W(T^-1 k) R = W2 W W2^-1", "R+ W(T^-1 k) R = W2^-1 W W2", "R+ W(T^-1 k) R = W0 W W0^-1", "R+ W(T^-1 k) R = W0^-1 W W0"];
        for v in pts.iter() {
            let k = [v[0], v[1], v[2]];
            let w = per_frame_w(lam, k);
            let w2 = per_frame_factor(lam, 2, k);
            let w0 = per_frame_factor(lam, 0, k);
            let lhs1 = r4.mul(&per_frame_w(lam, t(k))).mul(&r4d);
            let lhs2 = r4d.mul(&per_frame_w(lam, ti(k))).mul(&r4);
            let c = [w2.mul(&w).mul(&w2.adj()), w2.adj().mul(&w).mul(&w2), w0.mul(&w).mul(&w0.adj()), w0.adj().mul(&w).mul(&w0)];
            for i in 0..4 {
                worst[i] = worst[i].max(lhs1.sub(&c[i]).maxnorm());
                worst[4 + i] = worst[4 + i].max(lhs2.sub(&c[i]).maxnorm());
            }
        }
        for i in 0..8 {
            println!("  HAND-7 turn, lambda = {}: {}: worst {:.3e} at 1000 points", lam, names[i], worst[i]);
        }
    }
}

/// HAND-7 review B1 and B4, on the matrices, off lambda = 1: the one-sided carrier (a travel and then a read) for both
/// mirror choices: the turn, the corners' mass, the massless points off the origin, the smallest gap.
fn onesided() {
    use std::f64::consts::PI;
    let pts = read_pts("points_gw8.txt");
    let r2 = {
        let mut r = M2::id().sc(C::new(0.5, 0.0));
        for a in 0..3 {
            r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
        }
        r
    };
    let mut r4 = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r4.m[i][j] = r2.m[i][j];
            r4.m[2 + i][2 + j] = r2.m[i][j];
        }
    }
    let t = |k: [f64; 3]| [k[1], k[2], k[0]];
    let lams = [0.05, 0.1, 0.2, 0.25, 0.3, 0.37, 0.4, 0.5, 0.6, 0.7, 0.79, 0.8, 0.83, 0.86, 0.9, 0.95, 0.99];
    for mk in [MirrorKind::SameSlot, MirrorKind::Reversed] {
        println!("== mirror {:?}", mk);
        // the turn: R W(Tk) R+ against S0 W S0^-1 and the other conjugators
        for lam in [0.5, 0.83] {
            let (mut a, mut b, mut c) = (0.0f64, 0.0f64, 0.0f64);
            for v in pts.iter().take(300) {
                let k = [v[0], v[1], v[2]];
                let w = one_sided_w(lam, mk, k);
                let lhs = r4.mul(&one_sided_w(lam, mk, t(k))).mul(&r4.adj());
                let s0 = one_sided_slot(lam, mk, 0, k);
                let s2 = one_sided_slot(lam, mk, 2, k);
                a = a.max(lhs.sub(&s0.mul(&w).mul(&s0.adj())).maxnorm());
                b = b.max(lhs.sub(&s2.adj().mul(&w).mul(&s2)).maxnorm());
                // spectra alone: the sorted eigenphases
                let ph = |m: &M4| { let mut x: Vec<f64> = holon_unify::hand5::bands4(m).lam.iter().map(|l| l.im.atan2(l.re)).collect(); x.sort_by(|p, q| p.partial_cmp(q).unwrap()); x };
                let (p1, p2) = (ph(&lhs), ph(&w));
                c = c.max((0..4).map(|i| (p1[i] - p2[i]).abs()).fold(0.0, f64::max));
            }
            println!("  turn, lambda = {}: R W(Tk) R+ = S0 W S0^-1 worst {:.3e}; = S2^-1 W S2 worst {:.3e}; eigenphases alone worst {:.3e} (300 points)", lam, a, b, c);
        }
        // the corners (+-pi/2)^3 and the 36 nodes, per strength: the smallest half-gap at the 35 nodes off the origin
        let nodes = holon_unify::hand5::nodes();
        for &lam in &lams {
            let mut worst_node = (f64::INFINITY, [0.0; 3]);
            for (k, _) in nodes.iter().skip(1) {
                let g = half_gap4(&one_sided_w(lam, mk, *k));
                if g < worst_node.0 { worst_node = (g, *k); }
            }
            // body diagonals (+-t,+-t,+-t) and a seeded draw of 4000 points with descent
            let mut g = Lcg(0x7e57_0001 ^ (lam.to_bits()));
            let mut best = (f64::INFINITY, [0.0; 3]);
            let mut consider = |k: [f64; 3], best: &mut (f64, [f64; 3])| {
                let r = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
                if r < 0.15 { return; }
                let h = half_gap4(&one_sided_w(lam, mk, k));
                if h < best.0 { *best = (h, k); }
            };
            for sx in [1.0, -1.0] { for sy in [1.0, -1.0] { for sz in [1.0, -1.0] {
                for i in 1..=600 { let tt = PI * i as f64 / 600.0; consider([sx * tt, sy * tt, sz * tt], &mut best); }
            }}}
            for _ in 0..4000 { let k = [g.s(PI), g.s(PI), g.s(PI)]; consider(k, &mut best); }
            // descent from the best point
            let mut k = best.1;
            let mut h = best.0;
            let mut step = 0.05;
            for _ in 0..4000 {
                let mut improved = false;
                for a in 0..3 { for sg in [1.0, -1.0] {
                    let mut kk = k; kk[a] += sg * step;
                    let r = (kk[0] * kk[0] + kk[1] * kk[1] + kk[2] * kk[2]).sqrt();
                    if r < 0.15 { continue; }
                    let hh = half_gap4(&one_sided_w(lam, mk, kk));
                    if hh < h { h = hh; k = kk; improved = true; }
                }}
                if !improved { step *= 0.5; if step < 1e-9 { break; } }
            }
            let corner = [PI / 2.0, PI / 2.0, PI / 2.0];
            let gc = half_gap4(&one_sided_w(lam, mk, corner));
            println!("  lambda = {:.2}: corner (pi/2)^3 half-gap {:.4e}; smallest at the 35 nodes {:.4e} at ({:+.3},{:+.3},{:+.3}); smallest off the origin (|k| > 0.15, diagonals + 4000 + descent) {:.4e} at ({:+.4},{:+.4},{:+.4})",
                lam, gc, worst_node.0, worst_node.1[0], worst_node.1[1], worst_node.1[2], h, k[0], k[1], k[2]);
        }
    }
}

/// The lead's check: the read after every hop (fifteen a beat, each hop's share of G / 3), mirrors (a) and (b): the turn,
/// the massless points off the origin (36 nodes, corners, body diagonals, a zone scan with descent), the smallest gap.
fn perhop() {
    use std::f64::consts::PI;
    let pts = read_pts("points_gw8.txt");
    let r2 = {
        let mut r = M2::id().sc(C::new(0.5, 0.0));
        for a in 0..3 {
            r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
        }
        r
    };
    let mut r4 = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r4.m[i][j] = r2.m[i][j];
            r4.m[2 + i][2 + j] = r2.m[i][j];
        }
    }
    let t = |k: [f64; 3]| [k[1], k[2], k[0]];
    let ph = |m: &M4| { let mut x: Vec<f64> = holon_unify::hand5::bands4(m).lam.iter().map(|l| l.im.atan2(l.re)).collect(); x.sort_by(|p, q| p.partial_cmp(q).unwrap()); x };
    for mk in [MirrorKind::SameSlot, MirrorKind::Reversed] {
        println!("== per-hop read, mirror {:?}", mk);
        for lam in [0.5, 0.83] {
            let (mut a, mut c) = (0.0f64, 0.0f64);
            for v in pts.iter().take(300) {
                let k = [v[0], v[1], v[2]];
                let w = per_hop_w(lam, mk, k);
                let lhs = r4.mul(&per_hop_w(lam, mk, t(k))).mul(&r4.adj());
                let p = per_hop_first(lam, mk, 5, k);
                a = a.max(lhs.sub(&p.mul(&w).mul(&p.adj())).maxnorm());
                let (p1, p2) = (ph(&lhs), ph(&w));
                c = c.max((0..4).map(|i| (p1[i] - p2[i]).abs()).fold(0.0, f64::max));
            }
            println!("  turn, lambda = {}: R W(Tk) R+ = P W P^-1 (P the first frame's five slots) worst {:.3e}; eigenphases alone worst {:.3e} (300 points)", lam, a, c);
        }
        let nodes = holon_unify::hand5::nodes();
        for lam in [0.25, 0.5, 0.83, 0.95] {
            let hg = |k: [f64; 3]| half_gap4(&per_hop_w(lam, mk, k));
            let mut worst_node = (f64::INFINITY, [0.0; 3]);
            for (k, _) in nodes.iter().skip(1) {
                let g = hg(*k);
                if g < worst_node.0 { worst_node = (g, *k); }
            }
            let gc = hg([PI / 2.0, PI / 2.0, PI / 2.0]);
            let mut best = (f64::INFINITY, [0.0; 3]);
            let mut consider = |k: [f64; 3], best: &mut (f64, [f64; 3])| {
                if (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt() < 0.15 { return; }
                let h = hg(k);
                if h < best.0 { *best = (h, k); }
            };
            let mut diag = (f64::INFINITY, [0.0; 3]);
            for sx in [1.0, -1.0] { for sy in [1.0, -1.0] { for sz in [1.0, -1.0] {
                for i in 1..=600 { let tt = PI * i as f64 / 600.0; consider([sx * tt, sy * tt, sz * tt], &mut diag); }
            }}}
            let mut g = Lcg(0x7e57_0002 ^ lam.to_bits());
            for _ in 0..6000 { let k = [g.s(PI), g.s(PI), g.s(PI)]; consider(k, &mut best); }
            if diag.0 < best.0 { best = diag; }
            // descent from the best five starts of a second pass is costly; descend from the best point
            let mut k = best.1;
            let mut h = best.0;
            let mut step = 0.05;
            for _ in 0..4000 {
                let mut improved = false;
                for a in 0..3 { for sg in [1.0, -1.0] {
                    let mut kk = k; kk[a] += sg * step;
                    if (kk[0] * kk[0] + kk[1] * kk[1] + kk[2] * kk[2]).sqrt() < 0.15 { continue; }
                    let hh = hg(kk);
                    if hh < h { h = hh; k = kk; improved = true; }
                }}
                if !improved { step *= 0.5; if step < 1e-9 { break; } }
            }
            println!("  lambda = {:.2}: corner (pi/2)^3 half-gap {:.4e}; smallest at the 35 nodes {:.4e} at ({:+.3},{:+.3},{:+.3}); body diagonals {:.4e}; smallest off the origin (|k| > 0.15, diagonals + 6000 + descent) {:.4e} at ({:+.4},{:+.4},{:+.4})",
                lam, gc, worst_node.0, worst_node.1[0], worst_node.1[1], worst_node.1[2], diag.0, h, k[0], k[1], k[2]);
        }
    }
}

fn form_mu(p: f64) -> f64 { p }
fn form_gamma(p: f64) -> f64 { -(1.0 - p).ln() }
fn form_sin2(p: f64) -> f64 { p.sqrt().asin() }

/// HAND-7 with the compounded keep (the lead's check, 2026-12-14): once-a-beat with mu = K_b and Gamma = -ln (1 - K_b), and
/// the per-hop product with each hop's read its own factor (mu_i = lambda p_i, gamma_i = -ln (1 - lambda p_i),
/// sin^2 mu_i = lambda p_i), each per-hop form under the own-adjoint and HAND-5's mirrors. The turn and the massless points.
fn compound() {
    use std::f64::consts::PI;
    let pts = read_pts("points_gw8.txt");
    let r2 = {
        let mut r = M2::id().sc(C::new(0.5, 0.0));
        for a in 0..3 {
            r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
        }
        r
    };
    let mut r4 = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r4.m[i][j] = r2.m[i][j];
            r4.m[2 + i][2 + j] = r2.m[i][j];
        }
    }
    let t = |k: [f64; 3]| [k[1], k[2], k[0]];
    let ph = |m: &M4| { let mut x: Vec<f64> = holon_unify::hand5::bands4(m).lam.iter().map(|l| l.im.atan2(l.re)).collect(); x.sort_by(|p, q| p.partial_cmp(q).unwrap()); x };
    type WF = Box<dyn Fn(f64, [f64; 3]) -> M4>;
    let mut variants: Vec<(String, WF, WF)> = Vec::new();
    variants.push(("once-a-beat, mu = K_b, HAND-5 mirror".into(), Box::new(|lam, k| once_w(kb_gamma(lam, k).0, k)), Box::new(|_lam, k| first_frame_both(k))));
    variants.push(("once-a-beat, Gamma = -ln(1 - K_b), HAND-5 mirror".into(), Box::new(|lam, k| once_w(kb_gamma(lam, k).1, k)), Box::new(|_lam, k| first_frame_both(k))));
    variants.push(("control: HAND-5's carrier, m = lambda G / 3 (first order), HAND-5 mirror".into(), Box::new(|lam, k| once_w(holon_unify::hand5e::hop_leaks(lam, k).iter().sum(), k)), Box::new(|_lam, k| first_frame_both(k))));
    variants.push(("once-a-beat, mu = K_b, own-adjoint mirror".into(), Box::new(|lam, k| once_w_own(kb_gamma(lam, k).0, k)), Box::new(|_lam, k| first_frame_own(k))));
    variants.push(("once-a-beat, Gamma = -ln(1 - K_b), own-adjoint mirror".into(), Box::new(|lam, k| once_w_own(kb_gamma(lam, k).1, k)), Box::new(|_lam, k| first_frame_own(k))));
    let thirds_only = std::env::var("THIRDS").is_ok();
    if thirds_only { variants.clear(); }
    for (fname, f) in [("mu_f = l_f", form_mu as fn(f64) -> f64), ("gamma_f = -ln(1 - l_f)", form_gamma), ("sin^2 theta_f = l_f", form_sin2)] {
        for straddle in [false, true] {
            for mk in [MirrorKind::Reversed, MirrorKind::SameSlot] {
                let (f1, f2) = (f, f);
                variants.push((format!("thirds: three frame reads, {}, {}, mirror {:?}", fname, if straddle { "straddled" } else { "one-sided" }, mk),
                    Box::new(move |lam, k| frame_read_w(lam, mk, f1, straddle, k)),
                    Box::new(move |lam, k| frame_read_slot(lam, mk, f2, straddle, 0, k))));
            }
        }
    }
    if thirds_only {
        // fall through to the loop below with the thirds block only
    } else {
    for (fname, f) in [("mu_i = lam p_i", form_mu as fn(f64) -> f64), ("gamma_i = -ln(1 - lam p_i)", form_gamma), ("sin^2 mu_i = lam p_i", form_sin2)] {
        for mk in [MirrorKind::SameSlot, MirrorKind::Reversed] {
            let f1 = f;
            let f2 = f;
            variants.push((format!("per-hop product, {}, mirror {:?}", fname, mk),
                Box::new(move |lam, k| per_hop_w_form(lam, mk, f1, k)),
                Box::new(move |lam, k| per_hop_first_form(lam, mk, f2, 5, k))));
        }
    }
    }
    let special: Vec<(&str, [f64; 3])> = vec![("(pi/2)^3", [PI / 2.0; 3]), ("(pi,0,0)", [PI, 0.0, 0.0]), ("(pi,pi,0)", [PI, PI, 0.0]), ("(pi,pi,pi)", [PI; 3]),
        ("(0.63,0.61,-0.69)", [0.6340, 0.6079, -0.6854]), ("(pi/3)e_0", [PI / 3.0, 0.0, 0.0]), ("(2pi/3)e_0", [2.0 * PI / 3.0, 0.0, 0.0])];
    let nodes = holon_unify::hand5::nodes();
    let n = 40usize;
    for (name, wf, cf) in &variants {
        println!("== {}", name);
        for lam in [0.6, 0.8, 0.9457, 1.0] {
            let (mut a, mut c) = (0.0f64, 0.0f64);
            for v in pts.iter().take(200) {
                let k = [v[0], v[1], v[2]];
                let w = wf(lam, k);
                let lhs = r4.mul(&wf(lam, t(k))).mul(&r4.adj());
                let p = cf(lam, k);
                a = a.max(lhs.sub(&p.mul(&w).mul(&p.adj())).maxnorm());
                let (p1, p2) = (ph(&lhs), ph(&w));
                c = c.max((0..4).map(|i| (p1[i] - p2[i]).abs()).fold(0.0, f64::max));
            }
            let hg = |k: [f64; 3]| half_gap4(&wf(lam, k));
            let sp: Vec<String> = special.iter().map(|(nm, k)| format!("{} {:.3e}", nm, hg(*k))).collect();
            let mut wn = f64::INFINITY;
            for (k, _) in nodes.iter().skip(1) { wn = wn.min(hg(*k)); }
            // a grid n^3 over the zone shifted by half a step, then descent from the five lowest grid points off the origin
            let mut low: Vec<(f64, [f64; 3])> = Vec::new();
            for i in 0..n { for jj in 0..n { for kk in 0..n {
                let k = [-PI + (i as f64 + 0.5) * 2.0 * PI / n as f64, -PI + (jj as f64 + 0.5) * 2.0 * PI / n as f64, -PI + (kk as f64 + 0.5) * 2.0 * PI / n as f64];
                if (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt() < 0.15 { continue; }
                low.push((hg(k), k));
            }}}
            low.sort_by(|p, q| p.0.partial_cmp(&q.0).unwrap());
            let mut best = (f64::INFINITY, [0.0; 3]);
            for &(h0, k0) in low.iter().take(5) {
                let (mut h, mut k) = (h0, k0);
                let mut step = PI / n as f64;
                for _ in 0..3000 {
                    let mut improved = false;
                    for ax in 0..3 { for sg in [1.0, -1.0] {
                        let mut kk = k; kk[ax] += sg * step;
                        if (kk[0] * kk[0] + kk[1] * kk[1] + kk[2] * kk[2]).sqrt() < 0.15 { continue; }
                        let hh = hg(kk);
                        if hh < h { h = hh; k = kk; improved = true; }
                    }}
                    if !improved { step *= 0.5; if step < 1e-9 { break; } }
                }
                if h < best.0 { best = (h, k); }
            }
            for (nm, k) in &special { let h = hg(*k); if h < best.0 && nm.len() > 0 { best = (h, *k); } }
            if wn < best.0 { /* a node is lower */ }
            println!("  lambda = {}: turn worst {:.3e}, eigenphases alone {:.3e}; nodes off the origin min {:.3e}; off the origin (|k| > 0.15, grid {}^3 + descent + specials) min {:.3e} at ({:+.4},{:+.4},{:+.4}); {}",
                lam, a, c, wn, n, best.0.min(wn), best.1[0], best.1[1], best.1[2], sp.join(", "));
        }
    }
}

fn main() {
    let what = std::env::args().nth(1).unwrap_or_else(|| "all".into());
    let mut ok = true;
    if what == "carrier" || what == "all" {
        ok &= carrier();
    }
    if what == "g2" || what == "all" {
        ok &= g2();
    }
    if what == "g3" || what == "all" {
        ok &= g3();
    }
    if what == "g4" || what == "all" {
        ok &= g4();
    }
    if what == "g6" || what == "all" {
        ok &= g6();
    }
    if what == "compound" {
        compound();
    }
    if what == "perhop" {
        perhop();
    }
    if what == "onesided" {
        onesided();
    }
    if what == "turn7" {
        turn7();
    }
    if what == "cyc" {
        ok &= cyc();
    }
    if what == "g2at" {
        g2_at();
    }
    if what == "g6scan" {
        g6_scan();
    }
    if what == "g7w" || what == "all" {
        ok &= g7w();
    }
    if what == "g5" || what == "all" {
        ok &= g5();
    }
    if what == "g9" || what == "all" {
        g9();
    }
    println!("ALL {}", if ok { "PASS" } else { "FAIL" });
}

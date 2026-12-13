//! HAND-5 electron: the referee's gates on its matrices (`engine/kernel/SPEC_HAND5_ELECTRON.md` section 7: H5E-G2, G3, G4, G5,
//! G6, G9, and the referee's plants). Usage: `hand5e_checks [g2|g3|g4|g5|g6|g9|carrier|all]`. Reads the fixed point files of
//! `conformance/unify/hand5_runs/`. Prints `GATE <tag> PASS|FAIL <numbers>` lines.

use holon_unify::hand5::{Carrier, Plant5, M4};
use holon_unify::hand5e::{route_r_g, sigma_closed_c, sigma_ref_w, Elec, PlantE};
use holon_unify::lorentz::C;
use holon_unify::lorentz3::{beat_list, vs_of, walk_matrix};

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

fn g2() -> bool {
    let e = Elec::new(0.0, PlantE::default(), false);
    let mut pts: Vec<[f64; 3]> = read_pts("points_gw1.txt").iter().map(|v| [v[0], v[1], v[2]]).collect();
    pts.extend(pts_in_f(0x4835_2029, 256));
    let mut worst = 0.0f64;
    let mut at = [0.0; 3];
    for l in &pts {
        let a = e.g_all(*l);
        let b = route_r_g(*l);
        for j in 0..3 {
            let d = (a[j] - b[j]).abs() / (1.0 + b[j].abs());
            if d > worst {
                worst = d;
                at = *l;
            }
        }
    }
    // plant MIRORD: the mirror's runs out of order (it must change g at lambda = 0 nowhere: the mirror block is not read there;
    // G4 convicts it), reported
    let pass = worst <= 1e-12;
    println!("GATE H5E-G2 {} lambda=0 g_j vs route R g_all at {} points: worst |dg|/(1+|g|) = {:.3e} at l=({:+.4},{:+.4},{:+.4}) (bar 1e-12)",
        if pass { "PASS" } else { "FAIL" }, pts.len(), worst, at[0], at[1], at[2]);
    pass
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
    for (name, pl) in [("NOE", PlantE { noe: true, ..PlantE::default() }), ("P-W2", PlantE { undressed: true, ..PlantE::default() })] {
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
        ("MIRORD", PlantE { mirord: true, ..PlantE::default() }),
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
    let rs = [1e-2, 1e-3, 1e-4];
    let mut worst_pow = f64::INFINITY;
    let mut sup = [0.0f64; 3];
    for d in dirs26() {
        let mut diffs = [0.0; 3];
        for (i, &r) in rs.iter().enumerate() {
            let l = [r * d[0], r * d[1], r * d[2]];
            let (a, b) = (e1.g_all(l), e0.g_all(l));
            diffs[i] = (0..3).map(|j| (a[j] - b[j]).abs()).fold(0.0, f64::max);
            sup[i] = sup[i].max(diffs[i] * r);
        }
        // the power p in |diff| ~ r^p from the two smaller radii
        let p = (diffs[1] / diffs[2]).ln() / (rs[1] / rs[2]).ln();
        if p.is_finite() {
            worst_pow = worst_pow.min(p);
        }
    }
    let pass = worst_pow >= -1.0 - 1e-6;
    println!("GATE H5E-G5 {} origin: |g(lam=1) - g(lam=0)| ~ r^p, smallest p over 26 directions = {:.4} (green at p >= -1); max r|diff| at r = 1e-2, 1e-3, 1e-4: {:.3e} {:.3e} {:.3e}",
        if pass { "PASS" } else { "FAIL" }, worst_pow, sup[0], sup[1], sup[2]);
    pass
}

fn g6() -> bool {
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
    let mut worst = 0.0f64;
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
            worst = worst.max(x.adj().sub(&a.mul(&y).mul(&ai)).maxnorm());
        }
    }
    let pass = worst <= 1e-12 && worst_w <= 1e-12;
    println!("GATE H5E-G6 {} partner on W (G-W8) worst {:.3e}; on the vertices V(q;k)^+ = A V(-q;k+q) A^-1 worst {:.3e} at 1000 points (bar 1e-12)",
        if pass { "PASS" } else { "FAIL" }, worst_w, worst);
    pass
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
    if what == "g5" || what == "all" {
        ok &= g5();
    }
    if what == "g9" || what == "all" {
        g9();
    }
    println!("ALL {}", if ok { "PASS" } else { "FAIL" });
}

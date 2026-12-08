//! FRAME-DERIVE-1: the sector offset from one rule, and the record's energy as an identity. Stake `conformance/omega/FRAME_DERIVE1_STAKE.md`.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

type M = [[f64; 3]; 3];
const G: [f64; 3] = [1.0, 1.0, 2.0];

fn mul(a: &M, b: &M) -> M {
    let mut c = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            for k in 0..3 {
                c[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    c
}

/// The adjoint in the trace inner product: `G^-1 M^T G`.
fn adj(a: &M) -> M {
    let mut c = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[j][i] * G[j] / G[i];
        }
    }
    c
}

fn dist(a: &M, b: &M) -> f64 {
    let mut d = 0.0f64;
    for i in 0..3 {
        for j in 0..3 {
            d = d.max((a[i][j] - b[i][j]).abs());
        }
    }
    d
}

/// Travel's linear part on the excess `(A, B, X)`.
fn travel(om: f64) -> M {
    [[(-om).exp(), 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, (-0.5 * om).exp()]]
}

/// The read on the excess; `xw` scales the functional's coherence weight (1 in the engine; the plant uses 0.5).
fn read(p: f64, kappa: f64, h: f64, xw: f64) -> M {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let v = [s2, -s2, c2];
    let fun = [0.5 * s2, -0.5 * s2, xw * c2];
    let f = (-kappa * h).exp() - 1.0;
    let mut r = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = if i == j { 1.0 } else { 0.0 } + f * v[i] * fun[j];
        }
    }
    r
}

/// The walk by these matrices (source into A after the decay), for the tie to the engine.
fn walk_trace(t: &Ticks, p: f64, kappa: f64, read_first: bool) -> f64 {
    let mut y = [0.0f64; 3];
    let app = |m: &M, y: [f64; 3]| [0, 1, 2].map(|i| m[i][0] * y[0] + m[i][1] * y[1] + m[i][2] * y[2]);
    for k in 0..t.h.len() {
        let (e, r) = (travel(t.om[k]), read(p, kappa, t.h[k], 1.0));
        if read_first {
            y = app(&r, y);
            y = app(&e, y);
            y[0] += t.sv[k];
        } else {
            y = app(&e, y);
            y[0] += t.sv[k];
            y = app(&r, y);
        }
    }
    y[0] + y[1]
}

fn main() {
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);
    let kappa = 0.0358;
    let t = Ticks::new(&s, &edges_tau(64.0, Z0, Z1));
    println!("=== A. K = {:.4}, kappa = {}, ladder 64, {} frames", kk, kappa, t.h.len());
    for p in [0.5, 0.3] {
        let (er, re) = (sector_walk(&t, p, kappa, Order::ER, true, true), sector_walk(&t, p, kappa, Order::RE, true, true));
        let tie = (walk_trace(&t, p, kappa, false) - er.excess_trace).abs().max((walk_trace(&t, p, kappa, true) - re.excess_trace).abs());
        let (mut a1r, mut a1e, mut a2, mut pl1, mut pl2) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
        for k in 0..t.h.len() {
            let (e, r, rp) = (travel(t.om[k]), read(p, kappa, t.h[k], 1.0), read(p, kappa, t.h[k], 0.5));
            a1r = a1r.max(dist(&r, &adj(&r)));
            a1e = a1e.max(dist(&e, &adj(&e)));
            a2 = a2.max(dist(&mul(&e, &r), &adj(&mul(&r, &e))));
            pl1 = pl1.max(dist(&rp, &adj(&rp)));
            pl2 = pl2.max(dist(&mul(&e, &rp), &adj(&mul(&rp, &e))));
        }
        println!("p = {}: tie of these matrices to the engine's walk (both orders): {:.3e}", p, tie);
        println!("  A1 read self-adjoint: {:.3e}; travel self-adjoint: {:.3e}  ({})", a1r, a1e, if a1r < 1e-15 && a1e < 1e-15 { "pass" } else { "FAIL" });
        println!("  A2 the RE frame equals the adjoint of the ER frame: {:.3e}  ({})", a2, if a2 < 1e-15 { "pass" } else { "FAIL" });
        println!("  plant (coherence weight halved): read off self-adjoint by {:.3e}, frame off adjoint by {:.3e}  ({})", pl1, pl2,
            if p == 0.5 { "no coherence weight at p = 0.5: plant read at p = 0.3" } else if pl1 > 1e-6 && pl2 > 1e-6 { "convicted" } else { "NOT convicted" });
    }
    let p = 0.5;
    let net = two_sector_ticks(&t, p, kappa, Order::ER, Order::RE, true, true).net_per_decay;
    let mean = t.h.iter().sum::<f64>() / t.h.len() as f64;
    let flat = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: vec![mean; t.h.len()], decays: t.decays };
    let net_flat = two_sector_ticks(&flat, p, kappa, Order::ER, Order::RE, true, true).net_per_decay;
    let mut hr = t.h.clone();
    hr.reverse();
    let rev = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: hr, decays: t.decays };
    let net_rev = two_sector_ticks(&rev, p, kappa, Order::ER, Order::RE, true, true).net_per_decay;
    println!("net per decay, ER against RE: {:+.6e}", net);
    println!("  A4 every read width set to the mean: {:+.6e}  ({})", net_flat, if net_flat == 0.0 { "exactly 0: pass" } else { "FAIL" });
    println!("  A5 read widths in reverse order: {:+.6e}, ratio to the unreversed {:+.4}  ({})", net_rev, net_rev / net, if net_rev / net < 0.0 { "sign changes: pass" } else { "FAIL" });

    println!("\n=== B. the record's energy (Planck units, G = 1)");
    let l = 1.026028e61f64;
    let pi = std::f64::consts::PI;
    let (ent, temp, rho) = (pi * l * l, 1.0 / (2.0 * pi * l), 3.0 / (8.0 * pi * l * l));
    let e = rho * 4.0 * pi * l * l * l / 3.0;
    println!("B1 l = {:e}: E = {:.6e}, T S = {:.6e}, E / (T S) - 1 = {:.3e}  ({})", l, e, temp * ent, e / (temp * ent) - 1.0, if (e / (temp * ent) - 1.0).abs() < 1e-12 { "pass" } else { "FAIL" });
    let x = 0.8276f64;
    println!("B2 (R / l)^2 at R / l = {}: {:.4}  ({})", x, x * x, if (x * x - 0.685).abs() < 5e-4 { "0.685: pass" } else { "FAIL" });
}

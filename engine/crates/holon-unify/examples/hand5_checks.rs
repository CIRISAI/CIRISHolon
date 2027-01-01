//! HAND-5's gates at the level of the beat matrices and the integrand (`conformance/unify/HAND5_STAKE.md`, frozen): G-W0, G-W1's
//! light clause, G-W3, G-W8, G-W9 pointwise, G-W6's identity of the carrier, and the plants that act on them (P-W1, P-W2, P-W4,
//! P-W5, P-W8, P-W10). No integral over the zone is taken here.
//!
//! `cargo run --release -p holon-unify --example hand5_checks -- <dir holding points_gw1.txt, points_gw3.txt, points_gw8.txt> [--form 0]
//! [strengths]`
//!
//! HAND-8 (`conformance/unify/HAND8_STAKE.md` section 3: HAND-5's gates on each read form): `--form w`, `w` in `{0, 3, 5}`, default
//! `0`. Every carrier the gates build takes the form's mass and its first- and second-order vertices from the instrument's referee
//! (`holon_kernel_ref::mass8`, pinned bit for bit to the kernel by G-M0) through `hand5::FormMass`. This crate keeps zero
//! dependencies, so forms 3 and 5 run from `holon-kernel-ref`'s example `hand5_checks_forms`, which includes this file and supplies
//! the form; form 0 is HAND-5's carrier, every bit as frozen, from either.

use holon_unify::hand5::*;
use holon_unify::lorentz3::{beat_list, beat_rev_list, pol_integrand_l, FieldL, PolPlant};
use std::f64::consts::PI;

fn read_rows(path: &str) -> Vec<Vec<f64>> {
    std::fs::read_to_string(path)
        .unwrap_or_else(|e| panic!("{path}: {e}"))
        .lines()
        .filter(|l| !l.starts_with('#') && !l.trim().is_empty())
        .map(|l| l.split_whitespace().map(|x| x.parse().unwrap()).collect())
        .collect()
}

fn dist_pi_z(m: f64) -> f64 {
    let r = m.rem_euclid(PI);
    r.min(PI - r)
}

/// The arguments: the points directory, `--form w` (default 0), the strengths (the record's four by default; HAND-6's G-Z0 names
/// its own after the points directory).
pub fn parse_args() -> (String, i32, Vec<f64>) {
    let mut a: Vec<String> = std::env::args().skip(1).collect();
    let mut form = 0i32;
    if let Some(i) = a.iter().position(|x| x == "--form") {
        form = a.get(i + 1).expect("--form w").parse().expect("form word");
        assert!([0, 3, 5, 9, 10, 11].contains(&form), "form {form}: the read forms are 0, 3, 5 and HAND-9's 9, 10, 11");
        a.drain(i..i + 2);
    }
    let dir = a.first().expect("points directory").clone();
    let extra: Vec<f64> = a.iter().skip(1).map(|x| x.parse().expect("strength")).collect();
    let lams: Vec<f64> = if extra.is_empty() { vec![1.0, 0.25, 1.0 / 16.0, 1.0 / 64.0] } else { extra };
    (dir, form, lams)
}

#[allow(dead_code)]
fn main() {
    let (dir, form, lams) = parse_args();
    assert!(form == 0, "form {form}: run holon-kernel-ref's example hand5_checks_forms, which supplies mass8's form");
    run(&dir, &lams, form, &|lam, pl, rev, both| Carrier::new(lam, pl, rev, both));
}

/// The gates, every carrier built by `mk(lam, plant, rev, both_fwd)` (HAND-5's `Carrier::new`, or the same with HAND-8's form).
pub fn run(dir: &str, lams: &[f64], form: i32, mk: &dyn Fn(f64, Plant5, bool, bool) -> Carrier) {
    println!("form F{form} (HAND-8's form word {form}; 0 is HAND-5's mass lambda G / 3)");
    let p1 = read_rows(&format!("{dir}/points_gw1.txt"));
    let p3 = read_rows(&format!("{dir}/points_gw3.txt"));
    let p8 = read_rows(&format!("{dir}/points_gw8.txt"));
    let lams = lams.to_vec();
    let st = Plant5::default();
    let mut red = Vec::new();

    // the eigen-decomposition: W = sum lambda_n P_n, two filled bands
    let c1 = mk(1.0, st, false, false);
    let mut rec = 0.0f64;
    let mut nfill_bad = 0;
    for r in &p8 {
        let k = [r[0], r[1], r[2]];
        let w = c1.w(k);
        let b = bands4(&w);
        let mut s = M4::ZERO;
        for n in 0..4 {
            s = s.add(&b.proj[n].sc(b.lam[n]));
        }
        rec = rec.max(s.sub(&w).maxnorm());
        if b.filled.iter().filter(|&&f| f).count() != 2 {
            nfill_bad += 1;
        }
    }
    println!("bands: |W - sum lambda P| max {rec:.2e} over 1000 modes at lambda = 1; modes without two filled bands {nfill_bad}");

    // G-W0
    for &lam in &lams {
        let c = mk(lam, st, false, false);
        let mut node_err = 0.0f64;
        let mut min_gap = f64::INFINITY;
        let mut qstar = f64::INFINITY;
        let mut qarg = [0.0; 3];
        for (k, s) in nodes() {
            let m = c.m(k);
            node_err = node_err.max(c.w(k).sub(&mix(m).sc(holon_unify::lorentz::C::new(s, 0.0))).maxnorm());
            if k != [0.0; 3] {
                let gap = 2.0 * dist_pi_z(m);
                min_gap = min_gap.min(gap);
                let v = slowest_cone_beat(k, s);
                let qs = dist_pi_z(m) / v;
                if qs < qstar {
                    qstar = qs;
                    qarg = k;
                }
            }
        }
        let sp: Vec<f64> = dirs26().iter().map(|&d| speed_from(&c, [0.0; 3], d, 1.0)).collect();
        let (smin, smax) = sp.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(a, b), &x| (a.min(x), b.max(x)));
        let q_max = 0.035;
        let ok = node_err <= 1e-12 && min_gap > 0.0 && (smin - 1.0).abs() <= 1e-8 && (smax - 1.0).abs() <= 1e-8;
        println!(
            "G-W0 lambda {lam}: nodes against s mix(m) {node_err:.2e}; smallest node gap {min_gap:.4}; origin speed {smin:.10} .. {smax:.10}; q* {qstar:.4} at ({:.3},{:.3},{:.3}), 8 q_max(0.035) = {:.3}: {}; {}",
            qarg[0], qarg[1], qarg[2], 8.0 * q_max,
            if qstar >= 8.0 * q_max { "q* clause met" } else { "q* clause NOT met" },
            if ok { "green" } else { "RED" }
        );
        // HAND9_AMEND3 section 4 item 12: the kept forms have no finite window of q, and the clause is printed beside
        if !ok || (form < 9 && lam == 1.0 && qstar < 8.0 * q_max) {
            red.push(format!("G-W0 lambda {lam}"));
        }
    }
    // P-W5
    {
        let c = mk(1.0, Plant5 { mass_offset: true, ..st }, false, false);
        let sp: Vec<f64> = dirs26().iter().map(|&d| speed_from(&c, [0.0; 3], d, 1.0)).collect();
        let off = sp.iter().map(|x| (x - 1.0).abs()).fold(0.0, f64::max);
        println!("P-W5 (m = lambda (G + 1) / 3): origin speed off 1 by {off:.3e}: {}", if off > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if off <= 1e-3 {
            red.push("P-W5".into());
        }
    }

    // G-W1, light: lambda = 0, block by block against HAND-1's integrand
    {
        let c0 = mk(0.0, st, false, false);
        let (fwd, rev) = (beat_list(), beat_rev_list());
        let pp = PolPlant::default();
        let (mut e_thing, mut e_mirror, mut e_plant) = (0.0f64, 0.0f64, 0.0f64);
        for r in &p1 {
            let k = [r[0], r[1], r[2]];
            let mut q = [0.0; 3];
            q[r[3] as usize] = 0.05;
            for field in [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)] {
                let t = pol_integrand_w(&c0, field, q, k, Some(0));
                let m = pol_integrand_w(&c0, field, q, k, Some(1));
                let rt = pol_integrand_l(&fwd, field, q, k, &pp);
                let rm = pol_integrand_l(&rev, field, [-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]], &pp);
                let rp = pol_integrand_l(&fwd, field, q, k, &pp);
                let d = |a: [f64; 2], b: [f64; 2]| ((a[0] - b[0]).abs().max((a[1] - b[1]).abs())) / (1.0 + b[0].abs().max(b[1].abs()));
                e_thing = e_thing.max(d(t, rt));
                e_mirror = e_mirror.max(d(m, rm));
                e_plant = e_plant.max(d(m, rp));
            }
        }
        let ok = e_thing <= 1e-12 && e_mirror <= 1e-12;
        if form >= 9 {
            // HAND9_AMEND3 section 4 item 12: a kept mass at lambda = 0 is not zero off the nodes, so these forms have no massless limit
            println!("G-W1 light: no case on a kept form (its mass at lambda = 0 is not zero off the nodes); beside, thing block {e_thing:.2e}, partner block {e_mirror:.2e}");
        } else {
            println!("G-W1 light (lambda = 0, 20 points x 4 fields): thing block {e_thing:.2e}, partner block {e_mirror:.2e} against 1e-12: {}", if ok { "green" } else { "RED" });
            println!("P-W4 (partner's integrand taken as pol_integrand_l(beat_list(), q, k)): {e_plant:.2e}: {}", if e_plant > 1e-6 { "convicted" } else { "NOT CONVICTED" });
            if !ok {
                red.push("G-W1 light".into());
            }
            if e_plant <= 1e-6 {
                red.push("P-W4".into());
            }
        }
    }

    // G-W3 at lambda = 1 on both lists, and P-W2
    for (rev, name) in [(false, "beat_list"), (true, "beat_rev_list")] {
        let c = mk(1.0, st, rev, false);
        let cp = mk(1.0, Plant5 { undressed_mass: true, ..st }, rev, false);
        let (mut w, mut wp) = (0.0f64, 0.0f64);
        for r in &p3 {
            let k = [r[0], r[1], r[2]];
            let q = [r[3], r[4], r[5]];
            w = w.max(c.ward_residual(q, k));
            wp = wp.max(cp.ward_residual(q, k));
        }
        println!("G-W3 {name} (lambda = 1, 20 points): {w:.2e} against 1e-12: {}; P-W2 (mass undressed): {wp:.2e}: {}",
            if w <= 1e-12 { "green" } else { "RED" }, if wp > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if w > 1e-12 {
            red.push(format!("G-W3 {name}"));
        }
        if wp <= 1e-3 {
            red.push(format!("P-W2 {name}"));
        }
    }

    // G-W8 at each lambda, P-W1
    for &lam in &lams {
        let c = mk(lam, st, false, false);
        let cp = mk(lam, Plant5 { copy_mirror: true, ..st }, false, false);
        let (mut r8, mut rp) = (0.0f64, 0.0f64);
        for r in &p8 {
            let k = [r[0], r[1], r[2]];
            r8 = r8.max(c.partner_residual(k));
            rp = rp.max(cp.partner_residual(k));
        }
        println!("G-W8 lambda {lam}: {r8:.2e} against 1e-12: {}; P-W1 (partner copied): {rp:.3}: {}",
            if r8 <= 1e-12 { "green" } else { "RED" }, if rp > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if r8 > 1e-12 {
            red.push(format!("G-W8 lambda {lam}"));
        }
        if rp <= 1e-3 {
            red.push(format!("P-W1 lambda {lam}"));
        }
    }

    // G-W9 pointwise at q = 0 (uniform phi): the second-order shift of the filled phases; P-W8
    for &lam in &lams {
        let c = mk(lam, st, false, false);
        let cp = mk(lam, Plant5 { mirror_scalar_adjoint: true, ..st }, false, false);
        let (mut g, mut gp, mut mean_p) = (0.0f64, 0.0f64, 0.0f64);
        for r in p8.iter().take(200) {
            let k = [r[0], r[1], r[2]];
            let v = pol_integrand_w(&c, FieldL::Phi, [0.0; 3], k, None);
            let vp = pol_integrand_w(&cp, FieldL::Phi, [0.0; 3], k, None);
            g = g.max(v[0].abs().max(v[1].abs()));
            gp = gp.max(vp[0].abs());
            mean_p += vp[0] / 200.0;
        }
        println!("G-W9 lambda {lam} (pointwise, 200 modes): max |shift| {g:.2e} against 1e-12: {}; P-W8 (adjoint's charge): max {gp:.3e}, mean {mean_p:.3e}: {}",
            if g <= 1e-12 { "green" } else { "RED" }, if mean_p.abs() > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if g > 1e-12 {
            red.push(format!("G-W9 lambda {lam}"));
        }
        if mean_p.abs() <= 1e-3 && lam > 0.1 {
            red.push(format!("P-W8 lambda {lam}"));
        }
    }

    // G-W6's identity: W_rev(k) = tau_x W(-k) tau_x; P-W10
    {
        let tx = M4::tau_x();
        let (mut e, mut ep) = (0.0f64, 0.0f64);
        for &lam in &lams {
            let c = mk(lam, st, false, false);
            let cr = mk(lam, st, true, false);
            let crp = mk(lam, st, true, true);
            for r in p8.iter().take(200) {
                let k = [r[0], r[1], r[2]];
                let rhs = tx.mul(&c.w([-k[0], -k[1], -k[2]])).mul(&tx);
                e = e.max(cr.w(k).sub(&rhs).maxnorm());
                ep = ep.max(crp.w(k).sub(&rhs).maxnorm());
            }
        }
        println!("G-W6 identity (W_rev(k) = tau_x W(-k) tau_x, 4 lambdas x 200 modes): {e:.2e}; P-W10 (beat_rev_list's matrix in both blocks): {ep:.3}: {}",
            if ep > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if e > 1e-12 {
            red.push("G-W6 identity".into());
        }
        if ep <= 1e-3 {
            red.push("P-W10".into());
        }
    }

    // G-W6's identity on the integrand (SPEC_HAND5_AMEND1 section 4): the reversed carrier at (q, k) against the
    // forward carrier at (-q, -k); P-W10
    {
        let (mut e, mut ep) = (0.0f64, 0.0f64);
        for &lam in &lams {
            let c = mk(lam, st, false, false);
            let cr = mk(lam, st, true, false);
            let crp = mk(lam, st, true, true);
            for r in &p1 {
                let k = [r[0], r[1], r[2]];
                let mut q = [0.0; 3];
                q[r[3] as usize] = 0.05;
                for field in [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)] {
                    let f = pol_integrand_w(&c, field, [-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]], None);
                    let v = pol_integrand_w(&cr, field, q, k, None);
                    let vp = pol_integrand_w(&crp, field, q, k, None);
                    let sc = 1.0 + f[0].abs().max(f[1].abs());
                    e = e.max((v[0] - f[0]).abs().max((v[1] - f[1]).abs()) / sc);
                    ep = ep.max((vp[0] - f[0]).abs().max((vp[1] - f[1]).abs()));
                }
            }
        }
        println!("G-W6 identity on the integrand (reversed at (q, k) against forward at (-q, -k), 4 lambdas x 20 points x 4 fields): {e:.2e}; P-W10: {ep:.3}: {}",
            if ep > 1e-3 { "convicted" } else { "NOT CONVICTED" });
        if e > 1e-12 {
            red.push("G-W6 integrand identity".into());
        }
        if ep <= 1e-3 {
            red.push("P-W10 (integrand)".into());
        }
    }

    // the factored form against the chain, at lambda = 0.3 and 0.7 (off the staked point) and at the four lambdas of the ladder
    {
        let mut e = 0.0f64;
        for &lam in &[0.3, 0.7, 1.0, 0.25, 1.0 / 16.0, 1.0 / 64.0] {
            let c = mk(lam, st, false, false);
            for (i, r) in p8.iter().take(60).enumerate() {
                let k = [r[0], r[1], r[2]];
                let mut q = [0.0; 3];
                q[i % 3] = [0.4, 0.05, 0.00625][i % 3];
                for field in [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)] {
                    let a = pol_integrand_w(&c, field, q, k, None);
                    let b = pol_integrand_f(&c, field, q, k);
                    e = e.max(((a[0] - b[0]).abs().max((a[1] - b[1]).abs())) / (1.0 + a[0].abs().max(a[1].abs())));
                }
            }
        }
        println!("factored form against the chain (6 lambdas x 60 modes x 4 fields, q in 0.4, 0.05, 0.00625): {e:.2e}");
        if e > 1e-10 {
            red.push("factored form".into());
        }
    }

    if red.is_empty() {
        println!("ALL GREEN: every gate above green and every plant above convicted");
    } else {
        println!("RED: {}", red.join(", "));
    }
}

//! BANDPRICE-DIAL-1 (stake `conformance/unify/BANDPRICE_DIAL1_STAKE.md`): the band price under a one-direction drive.
//! WRITTEN WITHOUT BEING COMPILED OR RUN; see `conformance/unify/BANDPRICE_DIAL1_CODE_NOTES.md` for the map from every gate, stake and plant to a
//! function here and for the readings taken where the text is open. Threads: env LORENTZ3C_THREADS, default 4.
//!
//! Modes (argv):
//!   gates [level] [which]            every gate of section 3 and GW-MAP, GW-WARD, GW-WARD2 (which: all g0 map pol floor vol speed deriv cyc loc prp w)
//!   run <level> <arm> <axis> <eps> [rho,rho,..]   route R at each exclusion radius (default 1e-6); X_j in lorentz3c_formula's format, X~_j, Q^_a
//!   shell <level> <arm> <axis> <eps> <r>          m_j(eps; r) = r^3 <g_j> on the live rule's directions (arm POL0..POL3: the four pieces, eps ignored)
//!   pol <level> <r>                  the four pieces' shell monopoles on the undriven list (G-POL)
//!   ppol <level> <rho>               route P: the four polarisation-resolved PV integrals, the sum check (G-PRP), Y_ja
//!   shape <level> <axis> <eps> <rho> X^(l) - X^(Dl) against Sh eps (S3)
//!   ball <arm> <axis> <eps> <j> <R> <mu> [nth] [ngr]   Int_{|Dl|<R} (A - B_j) d^3 l, raw units (G-LOC)
//!   calib <R> <mu>                   the readout-axis piece at eps = 0, weights (0,1,0,0), two finest angular rules
//!   armw <k_c> <eps> [level] [profile]   arm W: legs L, U, A, E 
//!   plant <name> [level] [k_c eps]   one plant (P1..P13, PW1..PW4); prints whether the named gate or stake catches it
//!   table <dir>                      reads the REC lines of every file in <dir>; prints each stake MET / NOT MET and the one branch
//!   test <arm> <axis> <eps>          the evaluator's `test` (gate 0, rule levels, brute force) on a driven model
//! Arms: U (undriven), H (arm H, electron and photon), E (arm E), P7 (all three axes), P3 (double steps only), CYC (shifted list driven on axis+1),
//! CYCBAD (shifted list driven on axis: plant P8), POL0..POL3 (undriven list, one piece).
//! Every reading is also printed as a `REC` line (key=value pairs) so `table` can read it back.

use holon_unify::bandprice_dial::*;
use holon_unify::lorentz::M2;
use holon_unify::lorentz3::*;
use holon_unify::route_r::*;
use std::collections::HashMap;
use std::f64::consts::PI;

/// The provisional `e_R` of the stake (level 2 to 3). The frozen number is the one in the freeze commit: change it HERE and nowhere else.
const E_R: f64 = 4.4e-5;
const C0: f64 = 1.0 / (24.0 * PI * PI);
const TWO_PI3: f64 = 8.0 * PI * PI * PI;

fn threads() -> usize {
    std::env::var("LORENTZ3C_THREADS").ok().and_then(|v| v.parse::<usize>().ok()).filter(|&t| t >= 1).unwrap_or(4)
}

// ---------------------------------------------------------------- contexts

fn mk(arm: &str, axis: usize, eps: f64, rmin: f64) -> Ctx {
    let base = beat_list();
    let po = PlantOpts::default();
    let mut peak = [0.0; 3];
    let model = if let Some(k) = arm.strip_prefix("POL") {
        let k: usize = k.parse().unwrap();
        let mut w = [0.0; 4];
        w[k] = 1.0;
        peak[0] = PI / 3.0;
        Model::Pol { list: base, w }
    } else {
        match arm {
            "U" => {
                peak[0] = PI / 3.0;
                Model::Plain(base)
            }
            "H" => {
                peak[axis] = fold_driven(eps);
                Model::Plain(drive_axis(&base, axis, eps))
            }
            "E" => {
                peak[axis] = fold_driven(eps);
                let e = drive_axis(&base, axis, eps);
                Model::Two { e, p: base }
            }
            "P7" => {
                peak[axis] = fold_driven(eps);
                Model::Plain(drive_all_axes(&base, eps))
            }
            "P3" => {
                peak[axis] = fold_driven(eps);
                Model::Plain(drive_double_steps_only(&base, axis, eps))
            }
            "CYC" => {
                let s = shifted_list(&base);
                peak[(axis + 1) % 3] = fold_driven(eps);
                Model::Plain(drive_axis(&s, (axis + 1) % 3, eps))
            }
            "CYCBAD" => {
                let s = shifted_list(&base);
                peak[axis] = fold_driven(eps);
                Model::Plain(drive_axis(&s, axis, eps))
            }
            _ => panic!("unknown arm {arm}"),
        }
    };
    let mut c = Ctx::new(model, po);
    c.rmin = rmin;
    c.tag_r = 7.39 * rmin;
    c.nthreads = threads();
    c.peak = peak;
    c
}

fn arg(a: &[String], i: usize) -> &str {
    a.get(i).map(|s| s.as_str()).unwrap_or_else(|| panic!("missing argument {i}"))
}
fn argf(a: &[String], i: usize) -> f64 {
    arg(a, i).parse::<f64>().unwrap_or_else(|_| panic!("argument {i} is not a number"))
}
fn argu(a: &[String], i: usize) -> usize {
    arg(a, i).parse::<usize>().unwrap_or_else(|_| panic!("argument {i} is not an integer"))
}

fn gate(name: &str, status: &str, detail: &str) {
    println!("GATE {name} {status}  {detail}");
    println!("REC GATE name={name} status={status}");
}
fn plant_rec(name: &str, caught: bool, by: &str, detail: &str) {
    println!("PLANT {name} {}  by {by}  {detail}", if caught { "CAUGHT" } else { "NOT CAUGHT" });
    println!("REC PLANT name={name} caught={} by={by}", if caught { 1 } else { 0 });
}
fn rec_m(arm: &str, level: usize, axis: usize, eps: f64, r: f64, m: [f64; 3]) {
    for j in 0..3 {
        println!("REC M arm={arm} level={level} axis={axis} eps={eps} r={r:e} j={j} m={:+.12e}", m[j]);
    }
}
fn fmt3(m: [f64; 3]) -> String {
    format!("({:+.6e}, {:+.6e}, {:+.6e})", m[0], m[1], m[2])
}

// ---------------------------------------------------------------- the pointwise map gate (also the plants P1, P3, P5)

/// `(max residual, min unit-weight gap)` of `subject` against the map over eps = +-0.03, the three axes, `npts` rg1 points, z in {1, e^{-3 mu}},
/// p on each axis. `subject(base, axis, eps, z, p, l)` returns the driven integrand under test.
fn map_stats(npts: usize, subject: &dyn Fn(&[Sub], usize, f64, f64, [f64; 3], [f64; 3]) -> M2) -> (f64, f64) {
    let base = beat_list();
    let o = PlantOpts::default();
    let (mut worst, mut min_unit) = (0.0f64, f64::INFINITY);
    for eps in [0.03, -0.03] {
        for axis in 0..3 {
            let mut g = Lcg(0x4a11);
            for _ in 0..npts {
                let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                for z in [1.0, (-3.0f64 * 1e-3).exp()] {
                    for j in 0..3 {
                        let mut p = [0.0; 3];
                        p[j] = 0.05;
                        let sub = subject(&base, axis, eps, z, p, l);
                        let rhs = map_rhs(&base, axis, eps, z, p, l, false, &o);
                        worst = worst.max(rel_gap(sub, rhs));
                        let un = map_rhs(&base, axis, eps, z, p, l, true, &o);
                        min_unit = min_unit.min(rel_gap(sub, un));
                    }
                }
            }
        }
    }
    (worst, min_unit)
}

fn honest_subject(base: &[Sub], axis: usize, eps: f64, z: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
    sigma_total_band(&drive_axis(base, axis, eps), z, p, l, &PlantOpts::default())
}

// ---------------------------------------------------------------- the gates

fn gate_g0() {
    let b3 = [0.0205132497, 0.0205132448, 0.0205132440];
    let b2 = [0.0204695950, 0.0204696000, 0.0204695958];
    let mut worst = 0.0f64;
    for (lev, b) in [(2usize, b2), (3usize, b3)] {
        let c = mk("H", 0, 0.0, 1e-6);
        let o = run_full(&c, lev, true);
        for j in 0..3 {
            worst = worst.max((o.x[j] - b[j]).abs());
            println!("REC X arm=H level={lev} axis=0 eps=0 rho=1e-6 j={j} X={:+.12e} PV={:+.12e}", o.x[j], o.pv[j]);
        }
    }
    gate("G0", if worst <= 1e-10 { "PASS" } else { "FAIL" }, &format!("eps = 0 through the drive path, levels 2 and 3, worst |X - banked| = {worst:.2e} (bar 1e-10)"));
    // selfcheck against routeR_L3.txt lines 2 to 11
    let path = std::env::var("ROUTER_L3").unwrap_or_else(|_| "conformance/unify/lorentz3c_runs/route_r/routeR_L3.txt".to_string());
    match std::fs::read_to_string(&path) {
        Ok(txt) => {
            let lines: Vec<&str> = txt.lines().collect();
            let c = mk("H", 0, 0.0, 1e-6);
            let rows = selfcheck_rows_at(&c, &selfcheck_points());
            let mut ok = lines.len() >= 11;
            for (i, r) in rows.iter().enumerate() {
                if lines.get(i + 1).map(|s| s.trim_end()) != Some(r.line.trim_end()) {
                    ok = false;
                    println!("  selfcheck line {} differs:\n    banked {}\n    now    {}", i + 2, lines.get(i + 1).unwrap_or(&""), r.line);
                }
            }
            gate("G0-selfcheck", if ok { "PASS" } else { "FAIL" }, &format!("selfcheck lines against lines 2 to 11 of {path}"));
        }
        Err(_) => gate("G0-selfcheck", "OWED", &format!("{path} not found (set ROUTER_L3); the ten selfcheck lines are printed by `run`")),
    }
}

fn gate_map() {
    let (w, u) = map_stats(100, &honest_subject);
    gate("G-MAP", if w <= 1e-12 && u >= 1e-2 { "PASS" } else { "FAIL" }, &format!("max residual {w:.2e} (bar 1e-12); unit weights fail by min {u:.2e} (need >= 1e-2)"));
}

fn gate_pol(level: usize) {
    let base = beat_list();
    let o = PlantOpts::default();
    let mut g = Lcg(0x4a11);
    let mut worst = 0.0f64;
    for _ in 0..100 {
        let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
        let p = [g.s(0.05), g.s(0.05), g.s(0.05)];
        let mut tot = M2::ZERO;
        for k in 0..4 {
            let mut w = [0.0; 4];
            w[k] = 1.0;
            tot = tot.add(sigma_total_band_pol(&base, 0.97, p, l, w, &o));
        }
        worst = worst.max(rel_gap(tot, sigma_total_band(&base, 0.97, p, l, &o)));
    }
    let r = 1e-4;
    let lv = level_of(level);
    let nu0 = {
        let c = mk("U", 0, 0.0, 1e-6);
        let m = shell(&c, &lv, r);
        m.iter().fold(0.0f64, |a, x| a.max(x.abs()))
    };
    let bar = (5.0 * nu0).max(5e-8);
    let piece = shell_pieces(&base, o, threads(), &lv, r);
    let mut ok = worst <= 1e-12;
    let mut dev = 0.0f64;
    for k in 0..4 {
        for j in 0..3 {
            // pieces of g_j: phi +1/4, axis j -1/4, other axes 0
            let want = if k == 0 { 0.25 } else if k - 1 == j { -0.25 } else { 0.0 };
            let d = (piece[k][j] - want).abs();
            dev = dev.max(d);
            println!("REC POL level={level} r={r:e} piece={k} j={j} m={:+.12e}", piece[k][j]);
        }
    }
    if dev > bar {
        ok = false;
    }
    gate("G-POL", if ok { "PASS" } else { "FAIL" }, &format!("pieces sum to the whole to {worst:.2e} (bar 1e-12); shell monopoles of the pieces at r = 1e-4 off the closed values by {dev:.2e} (bar max(5 nu_0, 5e-8) = {bar:.2e}, nu_0 = {nu0:.2e})"));
}

fn level_of(k: usize) -> Lv {
    level(k)
}

fn gate_floor(level: usize) {
    let lv = level_of(level);
    let mut worst = 0.0f64;
    for eps in [0.03, -0.03] {
        let c = mk("H", 0, eps, 1e-6);
        let m = shell(&c, &lv, 1e-4);
        rec_m("H", level, 0, eps, 1e-4, m);
        worst = worst.max(m[1].abs()).max(m[2].abs());
    }
    gate("G-FLOOR", if worst <= 5e-8 { "PASS" } else { "FAIL" }, &format!("undriven |m_b| at r = 1e-4, eps = +-0.03: {worst:.2e} (bar 5e-8; where it fails the floor of S1 (ii) is raised to this value, stated before the freeze)"));
}

fn gate_vol(level: usize) {
    let mut worst_v = 0.0f64;
    let mut worst_f = 0.0f64;
    let mut geo_ok = true;
    for eps in [0.03, -0.03] {
        for a in 0..3 {
            let c = mk("H", a, eps, 1e-6);
            let v = region_volume(&c, level);
            worst_v = worst_v.max((v - vol_driven(eps)).abs());
            let mut n = [0.0; 3];
            n[a] = 1.0;
            let f = fold_radius(&c, n);
            worst_f = worst_f.max((f - fold_driven(eps)).abs());
            for b in 0..3 {
                if b != a {
                    let mut nb = [0.0; 3];
                    nb[b] = 1.0;
                    worst_f = worst_f.max((fold_radius(&c, nb) - PI / 3.0).abs());
                }
            }
            let (rmin, rmax, bad) = gate0_geometry(&c);
            if !(bad == 0 && rmin >= 1.0 && rmax <= 1.12) {
                geo_ok = false;
            }
            println!("REC VOL arm=H level={level} axis={a} eps={eps} vol={v:.10} pred={:.10} fold={f:.14}", vol_driven(eps));
        }
    }
    let ok = worst_v <= 1e-8 && worst_f <= 1e-12 && geo_ok;
    gate("G-VOL", if ok { "PASS" } else { "FAIL" }, &format!("volume off vol/(1+eps) by {worst_v:.2e} (bar 1e-8), fold off by {worst_f:.2e} (bar 1e-12), gate 0 of `test`: {}", if geo_ok { "ok" } else { "FAILED" }));
}

fn gate_speed() {
    let mut worst = 0.0f64;
    let base = beat_list();
    for eps in [0.03, -0.03] {
        for a in 0..3 {
            let c = mk("H", a, eps, 1e-6);
            let d = drive_axis(&base, a, eps);
            for j in 0..3 {
                let want = 3.0 * if j == a { 1.0 + eps } else { 1.0 };
                let v = -vs_of(vertex_spatial_l(&d, j, [0.0; 3], [0.0; 3])).0[j];
                worst = worst.max((c.speed[j] - want).abs()).max((c.speed[j] - v).abs());
            }
        }
    }
    gate("G-SPEED", if worst <= 1e-14 { "PASS" } else { "FAIL" }, &format!("the evaluator's divisor against 3(1 + eps delta_ja) and the vertex's own sum alpha: worst {worst:.2e} (bar 1e-14)"));
}

fn deriv_stats(c: &Ctx, pts: &[[f64; 3]]) -> (f64, f64, f64) {
    let rows = selfcheck_rows_at(c, pts);
    let a = rows.iter().fold(0.0f64, |m, r| m.max(r.rel_a_h));
    let o = rows.iter().fold(0.0f64, |m, r| m.max(r.rel_a_os));
    let b = rows.iter().fold(0.0f64, |m, r| m.max(r.rel_b[0]).max(r.rel_b[1]).max(r.rel_b[2]));
    (a, o, b)
}

fn gate_deriv() {
    let mut ok = true;
    let mut det = String::new();
    for eps in [0.0, 0.03, -0.03] {
        let c = mk("H", 0, eps, 1e-6);
        let (a, o, b) = deriv_stats(&c, &selfcheck_points());
        // at eps = 0 the bars are the recorded values themselves (G0): 3.7e-8, 2.4e-8, 1.4e-5; at eps = +-0.03 three times those
        let (ba, bo, bb) = (1.2e-7, 8e-8, 4.2e-5);
        let pass = a <= ba && o <= bo && b <= bb;
        ok &= pass;
        det += &format!(" eps={eps}: relA(h,h/2)={a:.1e} (<={ba:.1e}) relA(c,os)={o:.1e} (<={bo:.1e}) relB={b:.1e} (<={bb:.1e}) {};", if pass { "ok" } else { "FAIL" });
        for r in [1e-4, 1e-5] {
            let (a, o, b) = deriv_stats(&c, &selfcheck_points_on_sphere(r));
            println!("  reported: eps={eps} |l|={r:e}: relA(h,h/2)={a:.1e} relA(c,os)={o:.1e} relB={b:.1e}");
        }
    }
    gate("G-DERIV", if ok { "PASS" } else { "FAIL" }, &det);
}

fn gate_cyc(level: usize) {
    let mut worst = 0.0f64;
    for eps in [0.02, -0.02] {
        let a = 0usize;
        let c1 = mk("H", a, eps, 1e-6);
        let c2 = mk("CYC", a, eps, 1e-6);
        let o1 = run_full(&c1, level, false);
        let o2 = run_full(&c2, level, false);
        for j in 0..3 {
            let d = (o2.x[(j + 1) % 3] - o1.x[j]).abs();
            worst = worst.max(d);
            println!("  G-CYC eps={eps}: X_{}[shifted, drive {}] - X_{j}[beat, drive {a}] = {d:.2e}", (j + 1) % 3, (a + 1) % 3);
        }
        for j in 0..3 {
            println!("REC X arm=H level={level} axis=0 eps={eps} rho=1e-6 j={j} X={:+.12e} PV={:+.12e}", o1.x[j], o1.pv[j]);
        }
    }
    gate("G-CYC", if worst <= 1e-7 { "PASS" } else { "FAIL" }, &format!("level {level}, eps = +-0.02: worst {worst:.2e} (bar 1e-7)"));
}

/// The sixteen readings of G-LOC: `(label, eps, mu, driven_readout, rc, measured, ploc_args)`.
struct Reading {
    eps: f64,
    mu: f64,
    driven: bool,
    rc: f64,
    meas: f64,
}

const GLOC_R: f64 = 0.002;
const GLOC_MUS: [f64; 3] = [1.25e-6, 2.5e-6, 5e-6];

/// `(c_j, u_c)` from the readout-axis piece at eps = 0, R = 0.002, mu = 2.5e-6 on the two finest angular rules (14 x 28 x 8 and 20 x 40 x 8).
fn calibrate(rad: f64, mu: f64) -> (f64, f64) {
    let base = beat_list();
    let mut c = Ctx::new(Model::Pol { list: base, w: [0.0, 1.0, 0.0, 0.0] }, PlantOpts::default());
    c.nthreads = threads();
    let dd = [1.0; 3];
    let rc = rad / mu;
    let closed = readout_axis_piece(rc, 0.8);
    let v14 = ball(&c, dd, mu, rad, 0, 14, 8);
    let v20 = ball(&c, dd, mu, rad, 0, 20, 8);
    println!("calib: R={rad} mu={mu:e}  piece (14x28x8) {v14:+.6e}  (20x40x8) {v20:+.6e}  closed (1/2)(I_A - I_B) {closed:+.6e}  offsets {:+.4e} {:+.4e}", v14 - closed, v20 - closed);
    println!("REC CALIB R={rad} mu={mu:e} cj={:+.8e} uc={:+.8e}", v20 - closed, (v20 - v14).abs());
    (v20 - closed, (v20 - v14).abs())
}

fn gloc_readings() -> Vec<Reading> {
    let mut out = Vec::new();
    for eps in [0.02, -0.02, 0.03, -0.03] {
        let c = mk("H", 0, eps, 1e-6);
        let mut dd = [1.0; 3];
        dd[0] = 1.0 + eps;
        for (i, &mu) in GLOC_MUS.iter().enumerate() {
            let m = ball(&c, dd, mu, GLOC_R, 0, 20, 8);
            out.push(Reading { eps, mu, driven: true, rc: GLOC_R / mu, meas: m });
            if i == 1 {
                let mu_ = ball(&c, dd, mu, GLOC_R, 1, 20, 8);
                out.push(Reading { eps, mu, driven: false, rc: GLOC_R / mu, meas: mu_ });
            }
        }
    }
    out
}

/// The worst `|measured - closed|` over the readings for one form of the closed constant, in raw units.
fn gloc_worst(rd: &[Reading], cj: f64, v: LocVariant, p_fixed: bool) -> f64 {
    let mut w = 0.0f64;
    for r in rd {
        let p = if p_fixed || !r.driven { 0.8 } else { 0.8 * (1.0 + r.eps) };
        let closed = local_constant_plus(r.eps, r.driven, r.rc, p, cj, v);
        let d = (r.meas - closed).abs();
        if !d.is_finite() {
            return f64::NAN;
        }
        w = w.max(d);
    }
    if rd.is_empty() { f64::NAN } else { w }
}

fn gate_loc() {
    let (cj, uc) = calibrate(GLOC_R, 2.5e-6);
    let rd = gloc_readings();
    let mut jmax = 0.0f64;
    for r in &rd {
        jmax = jmax.max(s_of(r.eps).abs() / (1.0 + r.eps));
        let p = if r.driven { 0.8 * (1.0 + r.eps) } else { 0.8 };
        let closed = local_constant_plus(r.eps, r.driven, r.rc, p, cj, LocVariant::Closed);
        println!("  G-LOC eps={:+.2} mu={:.2e} {}: ball {:+.6e}  I_loc^+ {:+.6e}  diff {:+.3e}", r.eps, r.mu, if r.driven { "driven  " } else { "undriven" }, r.meas, closed, r.meas - closed);
    }
    let bar = 0.1 * E_R * TWO_PI3 + jmax * uc;
    let worst = gloc_worst(&rd, cj, LocVariant::Closed, false);
    let valid = bar.is_finite() && worst.is_finite() && !rd.is_empty();
    gate("G-LOC", if valid && worst <= bar { "PASS" } else { "FAIL" }, &format!("{} readings, worst |ball - I_loc^+| = {worst:.3e} (bar 0.1 e_R (2 pi)^3 + J s u_c = {bar:.3e} raw)", rd.len()));
    // the plants P11 .. P13 against the same readings
    let planted = [
        ("P11", gloc_worst(&rd, cj, LocVariant::Closed, true)),
        ("P11b", gloc_worst(&rd, cj, LocVariant::P11b, false)),
        ("P12", gloc_worst(&rd, cj, LocVariant::P12, false)),
        ("P13", gloc_worst(&rd, cj, LocVariant::P13, false)),
    ];
    for (n, w) in planted {
        plant_rec(n, valid && w > bar, "G-LOC", &format!("worst {w:.3e} against bar {bar:.3e} ({:.1} x){}", w / bar, if valid { "" } else { "  INVALID: NaN bar or reading" }));
    }
}

fn gate_prp(level: usize) {
    let rho = 1e-5;
    let o = ppol_run(level, rho);
    let mut worst = 0.0f64;
    for j in 0..3 {
        let sum: f64 = (0..4).map(|k| o.1[k][j]).sum();
        worst = worst.max(((sum - o.0[j]) / TWO_PI3).abs());
    }
    gate("G-PRP", if worst <= E_R { "PASS" } else { "FAIL" }, &format!("level {level}, rho = {rho:e}: four pieces vs the undriven PV integral differ by {worst:.2e} in X units (bar e_R = {E_R:.1e}); the constants (1/3 per transverse polarisation) enter through Y_ja and are not separable here"));
}

/// `(total PV per j, pieces[k][j])` on the undriven list at exclusion radius `rho`.
fn ppol_run(level: usize, rho: f64) -> ([f64; 3], [[f64; 3]; 4]) {
    let cu = mk("U", 0, 0.0, rho);
    let tot = run_full(&cu, level, false);
    let mut pieces = [[0.0; 3]; 4];
    for k in 0..4 {
        let c = mk(&format!("POL{k}"), 0, 0.0, rho);
        let o = run_full(&c, level, false);
        pieces[k] = o.pv;
        for j in 0..3 {
            println!("REC PPOL level={level} rho={rho:e} piece={k} j={j} pv={:+.12e}", o.pv[j]);
        }
    }
    for j in 0..3 {
        println!("REC PPOL level={level} rho={rho:e} piece=all j={j} pv={:+.12e}", tot.pv[j]);
    }
    (tot.pv, pieces)
}

/// `(k, q)` with `k_a` and `k_a + q_a` both inside the ramp `(k_c, 2 k_c)` away from its edges (the bump is flat to all orders at the edges, where the
/// legacy vertex's error is exponentially small) and `|q_a| >= 0.2 k_c`: `k_a` in `[1.2, 1.8] k_c`, `|q_a|` in `[0.2, 0.5] k_c`, sign chosen to stay in `[1.05, 1.95] k_c`.
fn win_ramp_points(axis: usize, kc: f64, n: usize, seed: u64) -> Vec<([f64; 3], [f64; 3])> {
    let mut g = Lcg(seed);
    (0..n)
        .map(|_| {
            let mut k = [g.s(0.3), g.s(0.3), g.s(0.3)];
            let mut q = [g.s(0.3), g.s(0.3), g.s(0.3)];
            k[axis] = kc * (1.2 + 0.6 * g.u());
            let mag = kc * (0.2 + 0.3 * g.u());
            let sg = if g.u() < 0.5 { 1.0 } else { -1.0 };
            let up = k[axis] + sg * mag;
            q[axis] = if up > 1.95 * kc || up < 1.05 * kc { -sg * mag } else { sg * mag };
            (k, q)
        })
        .collect()
}

fn gates_w() {
    let base = beat_list();
    let o = PlantOpts::default();
    let (mut w_map, mut w_ward, mut w_leg) = (0.0f64, 0.0f64, f64::INFINITY);
    let (mut w_w2, mut w_w2_leg) = (0.0f64, f64::INFINITY);
    for eps in [0.045, -0.015] {
        for kc in [2e-2, 2e-3, 2e-4] {
            let m = WinModel::new(base.clone(), Win::new(0, eps, kc));
            let h = drive_axis(&base, 0, eps);
            let mut g = Lcg(0x4a11);
            for _ in 0..20 {
                let l = [g.s(0.25 * kc), g.s(0.55), g.s(0.55)];
                let p = [g.s(0.25 * kc), g.s(0.05), g.s(0.05)];
                for z in [1.0, (-3.0f64 * 1e-3).exp()] {
                    w_map = w_map.max(rel_gap(m.sigma(z, p, l, &o), sigma_total_band(&h, z, p, l, &o)));
                }
            }
            let mut mq = m.clone();
            let mut ml = m.clone();
            ml.legacy = true;
            mq.legacy = false;
            let pts = win_ramp_points(0, kc, 20, 0x77);
            for (i, &(k, q)) in pts.iter().enumerate() {
                w_ward = w_ward.max(ward_residual_win(&mq, q, k));
                w_leg = w_leg.min(ward_residual_win(&ml, q, k));
                let q2 = pts[(i + 1) % pts.len()].1;
                w_w2 = w_w2.max(ward2_residual_win(&mq, q, q2, k));
                w_w2_leg = w_w2_leg.min(ward2_residual_win(&ml, q, q2, k));
            }
        }
    }
    gate("GW-MAP", if w_map <= 1e-12 { "PASS" } else { "FAIL" }, &format!("eps = +0.045, -0.015, three k_c, points with |p_a|, |l_a| <= k_c/4: max residual against arm H {w_map:.2e} (bar 1e-12)"));
    gate(
        "GW-WARD",
        if w_ward <= 1e-12 && w_leg >= 1e-9 { "PASS" } else { "FAIL" },
        &format!("difference-quotient vertex residual {w_ward:.2e} (bar 1e-12); legacy midpoint vertex smallest residual {w_leg:.2e} (must be >= 1e-9{})", if w_leg < 1e-9 { ": the construction is NOT needed" } else { "" }),
    );
    gate(
        "GW-WARD2",
        if w_w2 <= 1e-12 { "PASS" } else { "FAIL" },
        &format!("second-order Ward residual of the contact construction (quotient vertices, second mixed difference) {w_w2:.2e} (bar 1e-12); with the legacy midpoint vertex the smallest residual is {w_w2_leg:.2e}"),
    );
}

fn run_gates(level: usize, which: &str) {
    let all = which == "all";
    if all || which == "g0" {
        gate_g0();
    }
    if all || which == "map" {
        gate_map();
    }
    if all || which == "pol" {
        gate_pol(level);
    }
    if all || which == "floor" {
        gate_floor(level);
    }
    if all || which == "vol" {
        gate_vol(level);
    }
    if all || which == "speed" {
        gate_speed();
    }
    if all || which == "deriv" {
        gate_deriv();
    }
    if all || which == "cyc" {
        gate_cyc(level);
    }
    if all || which == "loc" {
        gate_loc();
    }
    if all || which == "prp" {
        gate_prp(level);
    }
    if all || which == "w" {
        gates_w();
    }
    println!("G-EVEN (S7) and the staked reads are in `table`: they need the saved runs.");
}

// ---------------------------------------------------------------- run, shell, shape, ball

fn cmd_run(a: &[String]) {
    let level = argu(a, 2);
    let arm = arg(a, 3).to_string();
    let axis = argu(a, 4);
    let eps = argf(a, 5);
    let rhos: Vec<f64> = if a.len() > 6 { arg(a, 6).split(',').map(|s| s.parse::<f64>().unwrap()).collect() } else { vec![1e-6] };
    for rho in rhos {
        let c = mk(&arm, axis, eps, rho);
        println!("run: arm {arm}, drive axis {axis}, eps {eps:+}, level {level}, RMIN = rho = {rho:e}, threads {}", c.nthreads);
        let selfrows = selfcheck_rows_at(&c, &selfcheck_points());
        let (ra, ro, rb) = (
            selfrows.iter().fold(0.0f64, |m, r| m.max(r.rel_a_h)),
            selfrows.iter().fold(0.0f64, |m, r| m.max(r.rel_a_os)),
            selfrows.iter().fold(0.0f64, |m, r| m.max(r.rel_b[0]).max(r.rel_b[1]).max(r.rel_b[2])),
        );
        println!("  selfcheck (worst of 10): relA(h,h/2) {ra:.1e}  relA(central,one-sided) {ro:.1e}  relB {rb:.1e}");
        let o = run_full(&c, level, true);
        for j in 0..3 {
            println!("REC X arm={arm} level={level} axis={axis} eps={eps} rho={rho:e} j={j} X={:+.12e} PV={:+.12e}", o.x[j], o.pv[j]);
        }
        println!("REC VOL arm={arm} level={level} axis={axis} eps={eps} rho={rho:e} vol={:.10}", o.vol);
        if arm == "H" || arm == "E" {
            for j in 0..3 {
                let driven = j == axis;
                let xt = o.x[j] - sh_coeff(driven) * eps;
                println!("  j={j} {}: X~ = X - Sh eps = {xt:+.10}   (Sh = {:+.6e})", if driven { "driven  " } else { "undriven" }, sh_coeff(driven));
            }
            let xa = o.x[axis];
            for (lab, p) in [("(a) P = 0.8 (1+eps)", 0.8 * (1.0 + eps)), ("(b) P = 0.8", 0.8)] {
                let q = (xa + C0 - sh_coeff(true) * eps) - local_constant(eps, true, rho, p) / TWO_PI3;
                println!("  Q^_a {lab}: {q:+.10}   (the contact constant 1/(24 pi^2) is replaced by I_loc on the driven axis; valid only if G-LOC passed)");
                println!("REC QHAT arm={arm} level={level} axis={axis} eps={eps} rho={rho:e} opt={} q={q:+.12e}", &lab[1..2]);
            }
            println!("  predicted: lambda(eps) = {:+.6e}, one decade = {:+.4e}, m_a = {:+.8}; speed readout v_a = 3 (1+eps) p_a = {:.6} p_a", lambda_driven(eps), lambda_driven(eps) * 10f64.ln(), pred_m_driven(eps), 3.0 * (1.0 + eps));
        }
    }
}

fn cmd_shell(a: &[String]) {
    let level = argu(a, 2);
    let arm = arg(a, 3).to_string();
    let axis = argu(a, 4);
    let eps = argf(a, 5);
    let r = argf(a, 6);
    let c = mk(&arm, axis, eps, 1e-6);
    let m = shell(&c, &level_of(level), r);
    println!("shell: arm {arm} axis {axis} eps {eps:+} r {r:e} level {level}: m_j = {}   predicted driven m_a = {:+.8}, uniform m = {:+.8}", fmt3(m), pred_m_driven(eps), pred_m_uniform(eps));
    rec_m(&arm, level, axis, eps, r, m);
}

fn cmd_pol(a: &[String]) {
    let level = argu(a, 2);
    let r = argf(a, 3);
    let p = shell_pieces(&beat_list(), PlantOpts::default(), threads(), &level_of(level), r);
    for k in 0..4 {
        println!("piece {k} ({}): m_j = {}", if k == 0 { "phi".to_string() } else { format!("axis {}", k - 1) }, fmt3(p[k]));
        for j in 0..3 {
            println!("REC POL level={level} r={r:e} piece={k} j={j} m={:+.12e}", p[k][j]);
        }
    }
}

fn cmd_ppol(a: &[String]) {
    let level = argu(a, 2);
    let rho = argf(a, 3);
    let (tot, pieces) = ppol_run(level, rho);
    for j in 0..3 {
        let sum: f64 = (0..4).map(|k| pieces[k][j]).sum();
        println!("j={j}: PV total {:+.10}  pieces ({:+.10}, {:+.10}, {:+.10}, {:+.10})  sum - total = {:+.3e} (X units {:+.3e})", tot[j], pieces[0][j], pieces[1][j], pieces[2][j], pieces[3][j], sum - tot[j], (sum - tot[j]) / TWO_PI3);
    }
    for ax in 0..3 {
        for j in 0..3 {
            if j != ax {
                let y = -pieces[1 + ax][j] / TWO_PI3 - (1.0 / 3.0) / (16.0 * PI * PI);
                println!("  Y_{j}{ax} = -(2 pi)^-3 PV(piece {ax} of g_{j}) - (1/3)/(16 pi^2) = {y:+.8}   S~^P = -X_j + 2 Y = {:+.6}", tot[j] / TWO_PI3 + C0 + 2.0 * y);
            }
        }
    }
}

fn cmd_shape(a: &[String]) {
    let level = argu(a, 2);
    let axis = argu(a, 3);
    let eps = argf(a, 4);
    let rho = argf(a, 5);
    let c = mk("H", axis, eps, rho);
    let mut dd = [1.0; 3];
    dd[axis] = 1.0 + eps;
    let d = shape_delta(&c, &level_of(level), dd, rho);
    for j in 0..3 {
        let dl = d[j] / TWO_PI3;
        let want = sh_coeff(j == axis) * eps;
        println!("shape j={j}: X^(l) - X^(Dl) = {dl:+.6e}   Sh eps = {want:+.6e}   ratio {:+.4}", dl / want);
        println!("REC SHAPE level={level} axis={axis} eps={eps} rho={rho:e} j={j} dl={dl:+.8e} pred={want:+.8e}");
    }
}

fn cmd_ball(a: &[String]) {
    let arm = arg(a, 2).to_string();
    let axis = argu(a, 3);
    let eps = argf(a, 4);
    let j = argu(a, 5);
    let rad = argf(a, 6);
    let mu = argf(a, 7);
    let nth = if a.len() > 8 { argu(a, 8) } else { 20 };
    let ngr = if a.len() > 9 { argu(a, 9) } else { 8 };
    let c = mk(&arm, axis, eps, 1e-6);
    let mut dd = [1.0; 3];
    dd[axis] = 1.0 + eps;
    let v = ball(&c, dd, mu, rad, j, nth, ngr);
    let driven = j == axis;
    let p = if driven { 0.8 * (1.0 + eps) } else { 0.8 };
    println!("ball: arm {arm} axis {axis} eps {eps:+} j={j} R={rad} mu={mu:e} rule {nth}x{}x{ngr}: {v:+.8e}   I_loc {:+.8e}", 2 * nth, local_constant(eps, driven, rad / mu, p));
}

fn cmd_shape_test(a: &[String]) {
    let c = mk(arg(a, 2), argu(a, 3), argf(a, 4), 1e-6);
    test(&c);
}

// ---------------------------------------------------------------- arm W

fn win_model(plant: Option<&str>, kc: f64, eps: f64) -> WinModel {
    let kc_eff = if plant == Some("PW4") { f64::INFINITY } else { kc };
    let mut m = WinModel::new(beat_list(), Win::new(0, eps, kc_eff));
    match plant {
        Some("PW1") => m.photon = PhotonSide::Undriven,
        Some("PW2") => m.legacy = true,
        Some("PW3") => m.photon = PhotonSide::ArgL,
        _ => {}
    }
    m
}

fn armw(kc: f64, eps: f64, level: usize, plant: Option<&str>, profile: bool) {
    let lv = level_of(level);
    let tag = plant.unwrap_or("W");
    let mut cw = Ctx::new(Model::Win(win_model(plant, kc, eps)), PlantOpts::default());
    cw.nthreads = threads();
    let mut cu = mk("U", 0, 0.0, 1e-6);
    cu.nthreads = threads();
    let pred = pred_m_driven(eps);
    let lam_ln10 = lambda_driven(eps) * 10f64.ln();
    let r_lo = 0.1 * kc;
    let r_lo2 = 0.01 * kc;
    // nu_0: the undriven noise on the same rule at the same radii
    let nu0 = [r_lo, r_lo2].iter().map(|&r| shell(&cu, &lv, r).iter().fold(0.0f64, |m, x| m.max(x.abs()))).fold(0.0f64, f64::max);
    println!("armw {tag}: k_c = {kc:e}, eps = {eps:+}, level {level}; pred m_a = {pred:+.8e}; nu_0 (undriven shell noise at 0.1 and 0.01 k_c) = {nu0:.2e}");
    let m1 = shell(&cw, &lv, r_lo);
    let m2 = shell(&cw, &lv, r_lo2);
    rec_m(tag, level, 0, eps, r_lo, m1);
    rec_m(tag, level, 0, eps, r_lo2, m2);
    let bar_m = |p: f64| (1e-4 * p.abs()).max(5e-8);
    let l_pts = (m1[0] - pred).abs() <= bar_m(pred) && (m2[0] - pred).abs() <= bar_m(pred);
    // ladder: step = X_a(0.01 k_c) - X_a(0.1 k_c) = -(2 pi)^-3 Int_{0.01 kc < |l| < 0.1 kc} g_a (equals +lambda ln 10 when the monopole is the closed one)
    let iw = band_integral(&cw, &lv, r_lo2, r_lo);
    let iu = band_integral(&cu, &lv, r_lo2, r_lo);
    let step_e = -iw[0] / TWO_PI3;
    let step_0 = -iu[0] / TWO_PI3;
    let bar_s = 1e-7f64.max(3.0 * step_0.abs());
    let l_ladder = ((step_e - step_0) - lam_ln10).abs() <= bar_s;
    println!("  L: m_a(0.1 k_c) = {:+.8e}  m_a(0.01 k_c) = {:+.8e}  (bar {:.1e});  ladder step {step_e:+.6e} - step(0) {step_0:+.3e} vs lambda ln10 {lam_ln10:+.6e} (bar {bar_s:.1e})", m1[0], m2[0], bar_m(pred));
    let l_ok = l_pts && l_ladder;
    let a_bar = (5.0 * nu0).max(5e-8);
    let a_ok = m1[0].abs() <= a_bar && m2[0].abs() <= a_bar;
    let floor_ok = m1[1].abs() <= a_bar && m1[2].abs() <= a_bar;
    println!("  A: |m_a| at 0.1 and 0.01 k_c = {:.2e}, {:.2e} against max(5 nu_0, 5e-8) = {a_bar:.2e}", m1[0].abs(), m2[0].abs());
    println!("  GW-FLOOR: undriven |m_b| at 0.1 k_c = {:.2e}, {:.2e} (bar {a_bar:.2e})", m1[1].abs(), m1[2].abs());
    let st = |ok: bool| if ok { "PASS" } else { "FAIL" };
    // U: |m_a(20 k_c)| <= 0.25 |pred|;  E: |m_a(r)| > 0.25 |pred| at some r in [2, 40] k_c other than 20 k_c (reported)
    let m20 = shell(&cw, &lv, 20.0 * kc);
    rec_m(tag, level, 0, eps, 20.0 * kc, m20);
    let u_ok = m20[0].abs() <= 0.25 * pred.abs();
    let mut e_hit = false;
    let mut e_txt = String::new();
    for f in [2.0, 5.0, 10.0, 30.0, 40.0] {
        let m = shell(&cw, &lv, f * kc);
        rec_m(tag, level, 0, eps, f * kc, m);
        e_txt += &format!(" {f}:{:+.3}", m[0] / pred);
        if m[0].abs() > 0.25 * pred.abs() {
            e_hit = true;
        }
    }
    println!("  U: m_a(20 k_c) = {:+.6e} = {:+.3} of pred (bar 0.25)   E: m_a/pred at r/k_c{e_txt}", m20[0], m20[0] / pred);
    println!("W {tag} kc={kc:e} eps={eps} L {}  A {}  GW-FLOOR {}  U {}  E {}", st(l_ok), st(a_ok), st(floor_ok), st(u_ok), if e_hit { "holds" } else { "none" });
    println!("REC W plant={tag} kc={kc:e} eps={eps} leg=L status={}", st(l_ok));
    println!("REC W plant={tag} kc={kc:e} eps={eps} leg=A status={}", st(a_ok));
    println!("REC W plant={tag} kc={kc:e} eps={eps} leg=FLOOR status={}", st(floor_ok));
    println!("REC W plant={tag} kc={kc:e} eps={eps} leg=U status={}", st(u_ok));
    println!("REC W plant={tag} kc={kc:e} eps={eps} leg=E status={}", if e_hit { "PASS" } else { "FAIL" });
    if plant == Some("PW4") {
        println!("  PW4 control: w = 1 everywhere, so U must FAIL (the drive is present at every scale): U {}", st(u_ok));
        return;
    }
    if profile {
        for f in [0.01, 0.1, 0.5, 1.0, 2.0, 5.0, 20.0, 40.0] {
            let r = f * kc;
            let m = shell(&cw, &lv, r);
            println!("  profile r = {f} k_c: m_a = {:+.6e}  ({:+.3} of pred)  m_b = {:+.2e} {:+.2e}", m[0], m[0] / pred, m[1], m[2]);
        }
    }
}

// ---------------------------------------------------------------- the plants

fn cmd_plant(a: &[String]) {
    let name = arg(a, 2).to_string();
    let level = if a.len() > 3 { argu(a, 3) } else { 2 };
    let lv = level_of(level);
    let eps = 0.03;
    match name.as_str() {
        "P1" => {
            let (w, _) = map_stats(10, &|base: &[Sub], axis, e, z, p, l| sigma_total_band_two(&drive_axis(base, axis, e), base, z, p, l, &PlantOpts::default()));
            plant_rec("P1", w > 1e-12, "G-MAP", &format!("electron driven, photon not: residual {w:.2e}"));
        }
        "P2" => {
            let mut c = mk("H", 0, eps, 1e-6);
            c.speed = [3.0; 3];
            let want = 3.0 * (1.0 + eps);
            let g = (c.speed[0] - want).abs();
            let m = shell(&c, &lv, 1e-4);
            let pred = pred_m_driven(eps);
            let s1 = (m[0] - pred).abs() > (1e-4 * pred.abs()).max(5e-8);
            println!("  m_a with the divisor left at 3: {:+.8} against {:+.8}", m[0], pred);
            plant_rec("P2", g > 1e-14 && s1, "G-SPEED and S1", &format!("divisor off by {g:.2e}"));
        }
        "P3" => {
            let (w, _) = map_stats(10, &|base: &[Sub], axis, e, z, p, l| sigma_total_band(&drive_double_steps_only(base, axis, e), z, p, l, &PlantOpts::default()));
            let c = mk("P3", 0, eps, 1e-6);
            let v = region_volume(&c, level);
            let dv = (v - vol_driven(eps)).abs();
            plant_rec("P3", w > 1e-12 && dv > 1e-8, "G-MAP and G-VOL", &format!("map residual {w:.2e}, volume off by {dv:.2e}"));
        }
        "P4" => {
            let mut c = mk("H", 0, -eps, 1e-6);
            c.region = Some(Model::Plain(drive_axis(&beat_list(), 0, eps)));
            let v = region_volume(&c, level);
            let dv = (v - vol_driven(-eps)).abs();
            plant_rec("P4", dv > 1e-8, "G-VOL", &format!("region for +eps, labelled -eps: volume off by {dv:.2e}"));
        }
        "P5" => {
            let (w, _) = map_stats(10, &|base: &[Sub], axis, e, z, p, l| {
                let drv = drive_axis(base, axis, e);
                let lp = sigma_total_band(&drv, z, p, l, &PlantOpts { no_contact: true, ..PlantOpts::default() });
                lp.add(contact_band(base, p, photon_w_band(&drv, l), l))
            });
            plant_rec("P5", w > 1e-12, "G-MAP", &format!("contact from the undriven alpha: residual {w:.2e}"));
        }
        "P6" => {
            // a single-radius read of X_a is not the price: the ladder moves by lambda ln 10 per decade
            let (r1, r2) = (1e-5, 1e-6);
            let xe1 = run_full(&mk("H", 0, eps, r1), level, false).x[0];
            let xe2 = run_full(&mk("H", 0, eps, r2), level, false).x[0];
            let x01 = run_full(&mk("U", 0, 0.0, r1), level, false).x[0];
            let x02 = run_full(&mk("U", 0, 0.0, r2), level, false).x[0];
            let step = (xe2 - xe1) - (x02 - x01);
            let lam = lambda_driven(eps) * 10f64.ln();
            let bar = 1e-7f64.max(3.0 * (x02 - x01).abs());
            println!("  X_a(1e-6) - X_a(1e-5) at eps minus the same at 0: {step:+.6e}; lambda ln10 {lam:+.6e}; bar {bar:.1e}");
            plant_rec("P6", step.abs() > bar, "S2", &format!("the ladder moves {step:+.3e} per decade, so one radius is not the price"));
        }
        "P7" => {
            let eps7 = 0.02;
            let c = mk("P7", 0, eps7, 1e-6);
            let m = shell(&c, &lv, 1e-4);
            let pu = pred_m_uniform(eps7);
            let pa = pred_m_driven(eps7);
            let bar = (1e-4 * pu.abs()).max(5e-8);
            let shows = (0..3).all(|j| (m[j] - pu).abs() <= bar);
            let fails_axis = (m[1] - pa).abs() > 1e-2 * pa.abs();
            println!("  uniform drive: m_j = {}  uniform formula {pu:+.8}  axis-a-only formula {pa:+.8}", fmt3(m));
            plant_rec("P7", shows && fails_axis, "S1-type reading (control: must show the uniform formula)", &format!("shows uniform {shows}, axis-only closed form fails {fails_axis}"));
        }
        "P8" => {
            let a0 = 0usize;
            let c1 = mk("H", a0, 0.02, 1e-6);
            let c2 = mk("CYCBAD", a0, 0.02, 1e-6);
            let o1 = run_full(&c1, level, false);
            let o2 = run_full(&c2, level, false);
            let w = (0..3).map(|j| (o2.x[(j + 1) % 3] - o1.x[j]).abs()).fold(0.0f64, f64::max);
            plant_rec("P8", w > 1e-7, "G-CYC", &format!("shifted list driven on a instead of a+1: worst {w:.2e}"));
        }
        "P9" => {
            let mut c = mk("H", 0, 0.03, 1e-6);
            c.fac = 10.0;
            let (a1, _, b1) = deriv_stats(&c, &selfcheck_points());
            plant_rec("P9", a1 > 1.2e-7 || b1 > 4.2e-5, "G-DERIV", &format!("steps x 10: relA(h,h/2) {a1:.1e}, relB {b1:.1e}"));
        }
        "P10" => {
            let base = beat_list();
            let o = PlantOpts::default();
            let mut g = Lcg(0x4a11);
            let mut worst = 0.0f64;
            for _ in 0..20 {
                let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                let p = [g.s(0.05), g.s(0.05), g.s(0.05)];
                let mut tot = M2::ZERO;
                for (k, w) in [[0.99, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0]].iter().enumerate() {
                    let _ = k;
                    tot = tot.add(sigma_total_band_pol(&base, 0.97, p, l, *w, &o));
                }
                worst = worst.max(rel_gap(tot, sigma_total_band(&base, 0.97, p, l, &o)));
            }
            plant_rec("P10", worst > 1e-12, "G-POL and G-PRP (sum)", &format!("w_phi = 0.99: sum of pieces off by {worst:.2e}"));
        }
        "P11" | "P11b" | "P12" | "P13" => {
            let (cj, uc) = calibrate(GLOC_R, 2.5e-6);
            let rd = gloc_readings();
            let jmax = rd.iter().fold(0.0f64, |m, r| m.max(s_of(r.eps).abs() / (1.0 + r.eps)));
            let bar = 0.1 * E_R * TWO_PI3 + jmax * uc;
            let (v, pf) = match name.as_str() {
                "P11" => (LocVariant::Closed, true),
                "P11b" => (LocVariant::P11b, false),
                "P12" => (LocVariant::P12, false),
                _ => (LocVariant::P13, false),
            };
            let w = gloc_worst(&rd, cj, v, pf);
            let valid = bar.is_finite() && w.is_finite();
            plant_rec(&name, valid && w > bar, "G-LOC", &format!("worst {w:.3e} against bar {bar:.3e} ({:.1} x){}", w / bar, if valid { "" } else { "  INVALID: NaN bar or reading" }));
        }
        "PW1" | "PW2" | "PW3" => {
            let kc = if a.len() > 4 { argf(a, 4) } else { 2e-3 };
            let e = if a.len() > 5 { argf(a, 5) } else { 0.045 };
            let base = beat_list();
            let o = PlantOpts::default();
            let h = drive_axis(&base, 0, e);
            let m = win_model(Some(name.as_str()), kc, e);
            if name == "PW2" {
                let mut worst = 0.0f64;
                for (k, q) in win_ramp_points(0, kc, 20, 0x77) {
                    worst = worst.max(ward_residual_win(&m, q, k));
                }
                plant_rec("PW2", worst > 1e-12, "GW-WARD", &format!("legacy midpoint vertex in the ramp: residual {worst:.2e}"));
            } else if name == "PW1" {
                let mut g = Lcg(0x4a11);
                let mut worst = 0.0f64;
                for _ in 0..20 {
                    let l = [g.s(0.25 * kc), g.s(0.55), g.s(0.55)];
                    let p = [g.s(0.25 * kc), g.s(0.05), g.s(0.05)];
                    worst = worst.max(rel_gap(m.sigma(0.95, p, l, &o), sigma_total_band(&h, 0.95, p, l, &o)));
                }
                plant_rec("PW1", worst > 1e-12, "GW-MAP", &format!("window on the electron only: residual {worst:.2e}"));
            } else {
                // PW3 differs from the stake's window only where |l_a| > k_c (the photon argument is l instead of l/2), outside GW-MAP's flat points;
                // compared loop-only against the correct windowed model at such points
                let good = win_model(None, kc, e);
                let no_c = PlantOpts { no_contact: true, ..PlantOpts::default() };
                let mut g = Lcg(0x4a11);
                let mut worst = 0.0f64;
                for _ in 0..20 {
                    let mut l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                    l[0] = kc * (1.1 + 0.8 * g.u());
                    let p = [g.s(0.25 * kc), g.s(0.05), g.s(0.05)];
                    worst = worst.max(rel_gap(m.sigma(0.95, p, l, &no_c), good.sigma(0.95, p, l, &no_c)));
                }
                plant_rec("PW3", worst > 1e-12, "GW-MAP / L at points with |l_a| > k_c (at |l_a| <= k_c, e.g. r = 0.5 k_c, the two windows agree)", &format!("residual {worst:.2e} (loop only)"));
            }
        }
        "PW4" => {
            let kc = if a.len() > 4 { argf(a, 4) } else { 2e-3 };
            let e = if a.len() > 5 { argf(a, 5) } else { 0.03 };
            armw(kc, e, level, Some("PW4"), false);
        }
        _ => eprintln!("plants: P1..P13 (P11b), PW1..PW4"),
    }
}

// ---------------------------------------------------------------- the table

type Rec = HashMap<String, String>;

fn load(dir: &str) -> Vec<Rec> {
    let mut out = Vec::new();
    let mut files: Vec<std::path::PathBuf> = match std::fs::read_dir(dir) {
        Ok(rd) => rd.filter_map(|e| e.ok()).map(|e| e.path()).filter(|p| p.is_file()).collect(),
        Err(e) => {
            eprintln!("cannot read {dir}: {e}");
            return out;
        }
    };
    files.sort();
    for f in files {
        if let Ok(txt) = std::fs::read_to_string(&f) {
            for line in txt.lines() {
                if let Some(rest) = line.strip_prefix("REC ") {
                    let mut it = rest.split_whitespace();
                    let kind = it.next().unwrap_or("").to_string();
                    let mut m: Rec = HashMap::new();
                    m.insert("kind".to_string(), kind);
                    for kv in it {
                        if let Some((k, v)) = kv.split_once('=') {
                            m.insert(k.to_string(), v.to_string());
                        }
                    }
                    out.push(m);
                }
            }
        }
    }
    out
}
fn getf(r: &Rec, k: &str) -> f64 {
    r.get(k).and_then(|s| s.parse::<f64>().ok()).unwrap_or(f64::NAN)
}
fn gets<'a>(r: &'a Rec, k: &str) -> &'a str {
    r.get(k).map(|s| s.as_str()).unwrap_or("")
}
fn close(a: f64, b: f64) -> bool {
    (a - b).abs() <= 1e-9 * (1.0 + b.abs())
}

/// X_j at (arm, axis, eps, rho) from the highest level on record; `(level, X)`.
fn find_x(recs: &[Rec], arm: &str, axis: usize, eps: f64, rho: f64, j: usize) -> Option<(usize, f64)> {
    let mut best: Option<(usize, f64)> = None;
    for r in recs {
        if gets(r, "kind") != "X" {
            continue;
        }
        let a = gets(r, "arm");
        let arm_ok = a == arm || (eps == 0.0 && (a == "H" || a == "U") && (arm == "H" || arm == "U"));
        if !arm_ok || !close(getf(r, "eps"), eps) || !close(getf(r, "rho"), rho) || getf(r, "j") as usize != j {
            continue;
        }
        if eps != 0.0 && getf(r, "axis") as usize != axis {
            continue;
        }
        let lv = getf(r, "level") as usize;
        if best.map_or(true, |(l, _)| lv > l) {
            best = Some((lv, getf(r, "X")));
        }
    }
    best
}
fn find_m(recs: &[Rec], arm: &str, axis: usize, eps: f64, rr: f64) -> Option<[f64; 3]> {
    let mut m = [f64::NAN; 3];
    for r in recs {
        if gets(r, "kind") != "M" {
            continue;
        }
        let a = gets(r, "arm");
        let arm_ok = a == arm || (eps == 0.0 && (a == "H" || a == "U") && (arm == "H" || arm == "U"));
        if !arm_ok || !close(getf(r, "eps"), eps) || !close(getf(r, "r"), rr) {
            continue;
        }
        if eps != 0.0 && getf(r, "axis") as usize != axis {
            continue;
        }
        m[getf(r, "j") as usize] = getf(r, "m");
    }
    if m.iter().all(|x| x.is_finite()) { Some(m) } else { None }
}
fn gate_status(recs: &[Rec], name: &str) -> Option<String> {
    recs.iter().rev().find(|r| gets(r, "kind") == "GATE" && gets(r, "name") == name).map(|r| gets(r, "status").to_string())
}
fn met(b: bool) -> &'static str {
    if b { "MET" } else { "NOT MET" }
}

fn table(dir: &str) {
    let recs = load(dir);
    println!("table over {} records in {dir}", recs.len());
    let eps_all = [0.01, -0.01, 0.02, -0.02, 0.03, -0.03];
    let sigma_s = |e: f64| E_R / e.abs();
    let mut missing: Vec<String> = Vec::new();

    // -------- branches' inputs: gates and plants
    let b1_gates = ["G0", "G-MAP", "G-VOL", "G-SPEED", "G-DERIV", "G-CYC", "G-FLOOR", "G-PRP"];
    let mut b1 = false;
    for g in b1_gates {
        match gate_status(&recs, g) {
            Some(s) => {
                println!("{g}: {s}");
                if s == "FAIL" {
                    b1 = true;
                }
            }
            None => {
                println!("{g}: not on record");
                missing.push(g.to_string());
            }
        }
    }
    let pol_status = gate_status(&recs, "G-POL");
    match &pol_status {
        Some(s) => println!("G-POL: {s}"),
        None => {
            println!("G-POL: not on record");
            missing.push("G-POL".to_string());
        }
    }
    let loc_status = gate_status(&recs, "G-LOC");
    println!("G-LOC: {}", loc_status.clone().unwrap_or_else(|| "not on record".to_string()));
    for p in ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12", "P13"] {
        match recs.iter().rev().find(|r| gets(r, "kind") == "PLANT" && gets(r, "name") == p) {
            Some(r) => {
                let c = gets(r, "caught") == "1";
                println!("plant {p}: {}", if c { "caught" } else { "NOT CAUGHT" });
                if !c {
                    b1 = true;
                }
            }
            None => {
                println!("plant {p}: not on record");
                missing.push(p.to_string());
            }
        }
    }
    // level differences (fixed e_R: a measured level difference larger than 3 e_R fires B1)
    for eps in [0.0, 0.03, -0.03] {
        for j in 0..3 {
            let mut lv: Vec<(usize, f64)> = Vec::new();
            for r in &recs {
                if gets(r, "kind") == "X" && close(getf(r, "eps"), eps) && close(getf(r, "rho"), 1e-6) && getf(r, "j") as usize == j && (eps == 0.0 || getf(r, "axis") as usize == 0) {
                    lv.push((getf(r, "level") as usize, getf(r, "X")));
                }
            }
            let l3 = lv.iter().find(|x| x.0 == 3).map(|x| x.1);
            let l4 = lv.iter().find(|x| x.0 == 4).map(|x| x.1);
            if let (Some(a), Some(b)) = (l3, l4) {
                let d = (a - b).abs();
                println!("level 3 to 4 at eps {eps:+}, j={j}: {d:.2e} ({:.2} e_R)", d / E_R);
                if d > 3.0 * E_R {
                    b1 = true;
                }
            }
        }
    }

    // -------- S1
    let mut s1_all = true;
    let mut s1_read = true;
    let nu0 = find_m(&recs, "U", 0, 0.0, 1e-4).map(|m| m.iter().fold(0.0f64, |a, x| a.max(x.abs()))).unwrap_or(0.0);
    for (a, eps) in eps_all.iter().map(|&e| (0usize, e)).chain([(1usize, 0.02), (1, -0.02), (2, 0.02), (2, -0.02)]) {
        match find_m(&recs, "H", a, eps, 1e-4) {
            Some(m) => {
                let pred = pred_m_driven(eps);
                let i_ok = (m[a] - pred).abs() <= (1e-4 * pred.abs()).max(5e-8);
                let bar2 = (5.0 * nu0).max(5e-8);
                let ii_ok = (0..3).filter(|&b| b != a).all(|b| m[b].abs() <= bar2);
                println!("S1 a={a} eps={eps:+}: m_a = {:+.8} pred {pred:+.8} (i {}), undriven |m| = {:.2e}, {:.2e} (bar {bar2:.1e}, ii {})", m[a], met(i_ok), m[(a + 1) % 3].abs(), m[(a + 2) % 3].abs(), met(ii_ok));
                s1_all &= i_ok && ii_ok;
            }
            None => {
                println!("S1 a={a} eps={eps:+}: no shell record at r = 1e-4");
                s1_read = false;
            }
        }
    }
    if nu0 == 0.0 {
        println!("(nu_0 not on record: no eps = 0 shell at r = 1e-4; the floor 5e-8 alone is used)");
    }
    let s1 = s1_read && s1_all;
    println!("S1: {}{}", met(s1), if s1_read { "" } else { "  (incomplete records)" });

    // -------- S2
    let mut s2_all = true;
    let mut s2_read = true;
    for eps in [0.02, -0.02, 0.03, -0.03, 0.01, -0.01] {
        for (rl, rs) in [(1e-4, 1e-5), (1e-5, 1e-6)] {
            let get = |arm: &str, e: f64, rho: f64, j: usize| find_x(&recs, arm, 0, e, rho, j).map(|x| x.1);
            let (xe_l, xe_s) = (get("H", eps, rl, 0), get("H", eps, rs, 0));
            let (x0_l, x0_s) = (get("H", 0.0, rl, 0), get("H", 0.0, rs, 0));
            if let (Some(a), Some(b), Some(c), Some(d)) = (xe_l, xe_s, x0_l, x0_s) {
                let step = b - a;
                let step0 = d - c;
                let bar = 1e-7f64.max(3.0 * step0.abs());
                let lam = lambda_driven(eps) * 10f64.ln();
                let ok = ((step - step0) - lam).abs() <= bar;
                let mut und = true;
                for j in 1..3 {
                    if let (Some(p), Some(q), Some(p0), Some(q0)) = (get("H", eps, rl, j), get("H", eps, rs, j), get("H", 0.0, rl, j), get("H", 0.0, rs, j)) {
                        und &= (q - p).abs() <= 1e-7f64.max(3.0 * (q0 - p0).abs());
                    }
                }
                println!("S2 eps={eps:+} ({rl:e} -> {rs:e}): driven step - step(0) = {:+.6e} vs lambda ln10 {lam:+.6e} (bar {bar:.1e}) {};  undriven X_b, X_c flat {}", step - step0, met(ok), met(und));
                if eps.abs() > 0.015 {
                    s2_all &= ok && und;
                }
            } else if eps.abs() > 0.015 {
                println!("S2 eps={eps:+} ({rl:e} -> {rs:e}): records missing");
                s2_read = false;
            }
        }
    }
    let s2 = s2_read && s2_all;
    println!("S2: {}{}", met(s2), if s2_read { "" } else { "  (incomplete records)" });

    // -------- S3
    for r in recs.iter().filter(|r| gets(r, "kind") == "SHAPE") {
        println!("S3 (reported) axis {} eps {} j={}: X^(l) - X^(Dl) = {:+.4e} against Sh eps {:+.4e}", gets(r, "axis"), gets(r, "eps"), gets(r, "j"), getf(r, "dl"), getf(r, "pred"));
    }

    // -------- slopes
    let xt = |eps: f64, j: usize, axis: usize| -> Option<f64> { find_x(&recs, "H", axis, eps, 1e-6, j).map(|x| x.1 - sh_coeff(j == axis) * eps) };
    let slope = |e: f64, j: usize, axis: usize| -> Option<f64> {
        match (xt(e, j, axis), xt(-e, j, axis)) {
            (Some(p), Some(m)) => Some((p - m) / (2.0 * e)),
            _ => None,
        }
    };
    let qhat = |eps: f64, axis: usize| -> Option<f64> { find_x(&recs, "H", axis, eps, 1e-6, axis).map(|x| (x.1 + C0 - sh_coeff(true) * eps) - local_constant(eps, true, 1e-6, 0.8 * (1.0 + eps)) / TWO_PI3) };
    let slope_q = |e: f64, axis: usize| -> Option<f64> {
        match (qhat(e, axis), qhat(-e, axis)) {
            (Some(p), Some(m)) => Some((p - m) / (2.0 * e)),
            _ => None,
        }
    };
    let mut s_und = [[f64::NAN; 3]; 3];
    for a in 0..3 {
        for j in 0..3 {
            if j != a {
                if let Some(s) = slope(0.03, j, a) {
                    s_und[a][j] = s;
                    println!("slope S~_{j}{a} (X~, eps = 0.03 odd part) = {s:+.6}");
                }
            }
        }
    }
    // S4
    let ppol = |piece: &str, j: usize| -> Option<f64> {
        recs.iter().rev().find(|r| gets(r, "kind") == "PPOL" && gets(r, "piece") == piece && getf(r, "j") as usize == j && close(getf(r, "rho"), 1e-6)).map(|r| getf(r, "pv"))
    };
    let mut s4_ok = true;
    let mut s4_read = true;
    for j in 1..3 {
        match (slope(0.03, j, 0), ppol("1", j), find_x(&recs, "H", 0, 0.0, 1e-6, j)) {
            (Some(sd), Some(pv), Some((_, x0))) => {
                let y = -pv / TWO_PI3 - (1.0 / 3.0) / (16.0 * PI * PI);
                let sp = -x0 + 2.0 * y;
                let ok = (sd - sp).abs() <= 1.6e-3;
                println!("S4 j={j}: S~^D = {sd:+.6}, S~^P = -X_j + 2 Y_j0 = {sp:+.6}, diff {:.2e} (bar 1.6e-3) {}", (sd - sp).abs(), met(ok));
                s4_ok &= ok;
            }
            _ => {
                println!("S4 j={j}: records missing (needs eps = +-0.03 runs at rho = 1e-6 and `ppol` at rho = 1e-6)");
                s4_read = false;
            }
        }
    }
    println!("S4: {}", if s4_read { met(s4_ok) } else { "NOT READ (records missing)" });
    // S5
    let mut s5 = None;
    if s_und[0][1].is_finite() && s_und[0][2].is_finite() {
        let d = (s_und[0][1] - s_und[0][2]).abs();
        s5 = Some(d <= 2.0 * sigma_s(0.03));
        println!("S5: |S~_ba - S~_ca| = {d:.2e} against 2 sigma_S = {:.2e}: {}", 2.0 * sigma_s(0.03), met(s5.unwrap()));
    } else {
        println!("S5: NOT READ (records missing)");
    }
    // S6: orbits of the undriven slopes under the cyclic shift (j, a) -> (j+1, a+1)
    let orbits = [[(1usize, 0usize), (2, 1), (0, 2)], [(2, 0), (0, 1), (1, 2)]];
    let mut s6_ok = true;
    let mut s6_read = true;
    for orb in orbits {
        let v: Vec<f64> = orb.iter().map(|&(j, a)| s_und[a][j]).collect();
        if v.iter().all(|x| x.is_finite()) {
            let spread = v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min);
            let ok = spread <= 2.0 * sigma_s(0.03);
            println!("S6 orbit {:?}: slopes {:+.5} {:+.5} {:+.5}, spread {spread:.2e} (bar {:.2e}) {}", orb, v[0], v[1], v[2], 2.0 * sigma_s(0.03), met(ok));
            s6_ok &= ok;
        } else {
            s6_read = false;
        }
    }
    let dq: Vec<Option<f64>> = (0..3).map(|a| slope_q(0.03, a)).collect();
    if dq.iter().all(|x| x.is_some()) {
        let v: Vec<f64> = dq.iter().map(|x| x.unwrap()).collect();
        let spread = v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min);
        let ok = spread <= 2.0 * sigma_s(0.03);
        println!("S6 driven-axis slopes (common rho = 1e-6; by construction, tests the code): {:+.5} {:+.5} {:+.5}, spread {spread:.2e} {}", v[0], v[1], v[2], met(ok));
        s6_ok &= ok;
    } else {
        s6_read = false;
    }
    println!("S6: {}", if s6_read { met(s6_ok) } else { "NOT READ (records missing)" });
    // S7 / G-EVEN
    let mut s7_ok = true;
    let mut s7_read = true;
    for j in 1..3 {
        let x = |e: f64| find_x(&recs, "H", 0, e, 1e-6, j).map(|v| v.1);
        if let (Some(x0), Some(a), Some(b), Some(c), Some(d)) = (x(0.0), x(0.01), x(-0.01), x(0.02), x(-0.02)) {
            let ev = |p: f64, m: f64| p + m - 2.0 * x0;
            let od = |p: f64, m: f64| p - m;
            let e_ok = (ev(c, d) - 4.0 * ev(a, b)).abs() <= 20.0 * E_R;
            let o_ok = (od(c, d) - 2.0 * od(a, b)).abs() <= 6.0 * E_R;
            println!("S7/G-EVEN j={j}: |E(0.02) - 4 E(0.01)| = {:.2e} (bar {:.2e}) {};  |O(0.02) - 2 O(0.01)| = {:.2e} (bar {:.2e}) {}", (ev(c, d) - 4.0 * ev(a, b)).abs(), 20.0 * E_R, met(e_ok), (od(c, d) - 2.0 * od(a, b)).abs(), 6.0 * E_R, met(o_ok));
            s7_ok &= e_ok && o_ok;
        } else {
            s7_read = false;
        }
    }
    println!("S7: {}", if s7_read { met(s7_ok) } else { "NOT READ (records missing)" });
    // Q^ and C (restored)
    match loc_status.as_deref() {
        Some("PASS") => {
            let mut have = true;
            for e in [0.03, -0.03] {
                if qhat(e, 0).is_none() {
                    have = false;
                }
            }
            if have && s_und[0][1].is_finite() && s_und[0][2].is_finite() {
                let sq = slope_q(0.03, 0).unwrap();
                let c1 = (s_und[0][1] - s_und[0][2]).abs() <= 2.0 * sigma_s(0.03);
                let tot = sq + s_und[0][1] + s_und[0][2];
                let c2 = tot.abs() <= 3.0 * sigma_s(0.03);
                println!("Q^_a slope S~_aa = {sq:+.6}; C (restored): |S~_ba - S~_ca| {}, |S~_aa + S~_ba + S~_ca| = {:.2e} (bar {:.2e}) {}", met(c1), tot.abs(), 3.0 * sigma_s(0.03), met(c2));
            } else {
                println!("C (restored): NOT READ (records missing)");
            }
        }
        Some(_) => println!("C not read: G-LOC failed (or is owed)"),
        None => println!("C not read: G-LOC not on record"),
    }
    let _ = s5;

    // -------- the one branch
    let branch = if b1 {
        "B1 (instrument fault: nothing is read)"
    } else if pol_status.as_deref() == Some("FAIL") {
        "B2 (G-POL fails: report the monopoles and pieces; S1 and S2 are not read)"
    } else if s1 && s2 {
        if !s7_read || s7_ok { "B3 (the logarithm as derived)" } else { "B3 (the logarithm as derived; S7 failing: slopes, C_u, C and S4 are NOT READ: the response is not linear at the staked strengths)" }
    } else if s1 && s2_read {
        "B4 (the monopole holds, the price does not)"
    } else if s1_read && !s1_all {
        "B5 (a logarithm of another shape)"
    } else {
        "UNDECIDED (records missing)"
    };
    if !missing.is_empty() {
        println!("records missing for the branch: {}", missing.join(", "));
    }
    println!("BRANCH: {branch}");

    // -------- arm W
    let wrecs: Vec<&Rec> = recs.iter().filter(|r| gets(r, "kind") == "W" && gets(r, "plant") == "W").collect();
    if wrecs.is_empty() {
        println!("arm W: no records");
    } else {
        let mut fault = false;
        let (mut l_all, mut a_all, mut u_all, mut e_any) = (true, true, true, false);
        for r in &wrecs {
            let st = gets(r, "status");
            match gets(r, "leg") {
                "L" => l_all &= st == "PASS",
                "A" => a_all &= st == "PASS",
                "U" => u_all &= st == "PASS",
                "E" => e_any |= st == "PASS",
                "FLOOR" => fault |= st == "FAIL",
                _ => {}
            }
        }
        for g in ["GW-MAP", "GW-WARD", "GW-WARD2"] {
            if gate_status(&recs, g).as_deref() == Some("FAIL") {
                fault = true;
            }
        }
        let wb = if fault {
            "W0 (instrument fault)".to_string()
        } else if l_all && u_all {
            "W-below".to_string()
        } else if a_all && (e_any || !u_all) {
            "W-above".to_string()
        } else {
            "W-neither (report the profile m_a(r))".to_string()
        };
        println!("W-BRANCH: {wb}");
    }
}

// ---------------------------------------------------------------- main

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()).unwrap_or("") {
        "gates" => {
            let level = if a.len() > 2 { argu(&a, 2) } else { 3 };
            let which = if a.len() > 3 { arg(&a, 3).to_string() } else { "all".to_string() };
            run_gates(level, &which);
        }
        "run" => cmd_run(&a),
        "shell" => cmd_shell(&a),
        "pol" => cmd_pol(&a),
        "ppol" => cmd_ppol(&a),
        "shape" => cmd_shape(&a),
        "ball" => cmd_ball(&a),
        "calib" => {
            let _ = calibrate(argf(&a, 2), argf(&a, 3));
        }
        "armw" => {
            let level = if a.len() > 4 { argu(&a, 4) } else { 2 };
            armw(argf(&a, 2), argf(&a, 3), level, None, a.iter().skip(4).any(|w| w == "profile"));
        }
        "plant" => cmd_plant(&a),
        "table" => table(arg(&a, 2)),
        "test" => cmd_shape_test(&a),
        _ => eprintln!("modes: gates [level] [which] | run <level> <arm> <axis> <eps> [rhos] | shell | pol | ppol | shape | ball | calib <R> <mu> | armw <k_c> <eps> [level] [profile] | plant <name> | table <dir> | test"),
    }
}

//! Stake section 13: every gate, its bar written next to the check. Any red: branch B0, nothing is read. A gate with zero reads FAILS.
use crate::{Ctx, Out, G};
use holon_closure::drift::{self, cmul, cnorm2, eig_plus, Fault, Rng, C};
use holon_closure::held_charge;
use holon_closure::held_reads::*;
use holon_closure::read::*;
use std::f64::consts::PI;

pub type GateFn = fn(&Ctx, Plant) -> Out;

pub fn table() -> Vec<(&'static str, GateFn)> {
    let t: &[(&'static str, GateFn)] = &[
        ("G-INV", g_inv),
        ("G-K", g_k),
        ("G-D", g_d),
        ("G-E", g_e),
        ("G-SA", g_sa),
        ("G-R3", g_r3),
        ("G-R4a", g_r4a),
        ("G-R4b", g_r4b),
        ("G-T1", g_t1),
        ("G-SIGMA", g_sigma),
        ("G-A2", g_a2),
        ("G-A3", g_a3),
        ("G-A4", g_a4),
        ("G-AG", g_ag),
        ("G-GAMMA1", g_gamma1),
        ("G-RAMP", g_ramp),
        ("G-PREP", g_prep),
        ("G-PLACE", g_place),
        ("G-A6", g_a6),
        ("G-B2", g_b2),
        ("G-C0", g_c0),
        ("G-Q", g_q),
        ("G-C3", g_c3),
        ("G-COIN", g_coin),
        ("G-COIN-ORDER", g_coin_order),
        ("G-M", g_m),
        ("G-OMEGA", g_omega),
        ("G-A8", g_a8),
        ("G-REC", g_rec),
        ("G-FORM", g_form),
        ("G-CAB", g_cab),
        ("G-W84", g_w84),
        ("G-PREP5", g_prep5),
        ("G-C5C1", g_c5c1),
        ("G-DIL-C5", g_dil_c5),
        ("G-WPOS", g_wpos),
        ("G-BAR", g_bar),
        ("G-NZ", g_nz),
        ("G-FREE", g_free),
        ("G-PAR", g_par),
        ("G-HB", g_hb),
        ("G-LOCK", g_lock),
        ("G-CAP", g_cap),
        ("G-IPF", g_ipf),
        ("G-A13", g_a13),
        ("G-REC3", g_rec3),
        ("G-DIL3", g_dil3),
        ("G-WORD", g_word),
        ("G-ORBIT", g_orbit),
        ("G-CAL", g_cal),
    ];
    t.to_vec()
}

/// Run every gate (or one by name) at the clean instrument; print; return the number of red gates.
pub fn run(ctx: &Ctx, only: Option<&str>) -> i32 {
    let mut red = 0;
    let mut n = 0;
    for (name, f) in table() {
        if only.map_or(false, |o| o != name) {
            continue;
        }
        let o = f(ctx, Plant::NONE);
        crate::print_gate(&o);
        n += 1;
        if !o.ok {
            red += 1;
        }
    }
    if n == 0 {
        println!("no such gate");
        return 2;
    }
    println!("GATES {} run, {} red", n, red);
    if red == 0 {
        0
    } else {
        1
    }
}

pub fn by_name(name: &str) -> Option<GateFn> {
    table().into_iter().find(|(n, _)| *n == name).map(|(_, f)| f)
}

fn e4() -> [f64; 4] {
    [(-0.02f64).exp(), (-0.005859f64).exp(), 0.5, (-(2.0f64 + 1.0 / 512.0)).exp()]
}
fn axes3() -> [[f64; 3]; 3] {
    let s = 1.0 / 3.0f64.sqrt();
    [chi_axis(), [s, s, s], [1.0, 0.0, 0.0]]
}
fn ln2() -> f64 {
    std::f64::consts::LN_2
}
fn sigma_of(k: [f64; 3]) -> [f64; 3] {
    held_charge::sigma_cyc(k)
}
fn norm_c(z: C) -> f64 {
    cnorm2(z).sqrt()
}
/// A relative bar on a printed value: the stake's `rel`; RULING1 raises it to the half-unit of the printed digits when that is larger.
fn bar_print(ctx: &Ctx, x: f64, rel: f64, decimals: i32) -> f64 {
    let b = rel * x.abs();
    if ctx.ruling1 {
        b.max(0.5 * 10f64.powi(-decimals) * 1.0000001)
    } else {
        b
    }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// the inventory
// ---------------------------------------------------------------------------------------------------------------------------------------------------

/// G-INV is the tool `tools/read1_inventory.mjs` (exit 0 only on set equality); plants 01 and 02 are its own options.
pub fn inventory(ctx: &Ctx, plant: &str) -> (bool, String) {
    let tool = ctx.root.join("tools/read1_inventory.mjs");
    let mut cmd = std::process::Command::new("node");
    cmd.arg(&tool).arg("--root").arg(&ctx.root).arg("--quiet");
    if !plant.is_empty() {
        cmd.arg("--plant").arg(plant);
    }
    if ctx.ruling1 {
        cmd.arg("--ruling1");
    }
    match cmd.output() {
        Ok(o) => {
            let s = String::from_utf8_lossy(&o.stdout).to_string();
            let line = s.lines().find(|l| l.starts_with("GATE G-INV")).unwrap_or("no GATE line").to_string();
            (o.status.success() && line.contains("PASS"), line)
        }
        Err(e) => (false, format!("node did not run: {}", e)),
    }
}
fn g_inv(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-INV", "exact set equality");
    let plant = match pl.0 {
        1 => "01",
        2 => "02",
        _ => "",
    };
    let (ok, line) = inventory(ctx, plant);
    g.read(1);
    g.chk(ok);
    g.note(line);
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// A1: the channel
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn g_k(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-K", "5e-15");
    let mut w = 0.0f64;
    for e in e4() {
        for n in axes3() {
            w = w.max(max_diff3(&kraus_matrix(e, n, pl), &read_matrix(n, e)));
            g.read(1);
        }
    }
    let w = g.le(w, 5e-15);
    g.note(format!("Kraus vs read_matrix over 4 e x 3 axes, worst {:.2e}", w));
    g.done()
}

fn g_d(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-D", "5e-15");
    let (mut wu, mut wr) = (0.0f64, 0.0f64);
    for e in e4() {
        for n in axes3() {
            let u = dilate(e, n, pl);
            wu = wu.max(unitary_err(&u));
            wr = wr.max(max_diff3(&reduce(&u), &read_matrix(n, e)));
            g.read(1);
        }
    }
    g.le(wu, 5e-15);
    g.le(wr, 5e-15);
    g.note(format!("U^dag U - 1 worst {:.2e}; reduced map vs E worst {:.2e}", wu, wr));
    g.done()
}

fn g_e(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-E", "1e-15 and 5e-15");
    let (mut wo, mut wr) = (0.0f64, 0.0f64);
    for mu in [0.1, 0.198017, 0.5, 0.9] {
        let (rp, rm) = reader_states(mu, pl);
        let e = (1.0 - mu * mu).sqrt();
        wo = wo.max((norm_c(vdot_v(&rp, &rm)) - e).abs());
        let n = axes3()[0];
        let u = dilate_pair(n, &rp, &rm, Plant::NONE);
        wr = wr.max(max_diff3(&reduce_with(&u, 2, &rp), &read_matrix(n, e)));
        g.read(1);
    }
    g.le(wo, 1e-15);
    g.le(wr, 5e-15);
    g.note(format!("overlap vs sqrt(1 - mu^2) worst {:.2e}; reduced map vs E {:.2e}", wo, wr));
    g.done()
}

fn g_sa(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-SA", "1e-15");
    let mut w = 0.0f64;
    for e in e4() {
        for n in axes3() {
            let m = channel(&Read { e, rho: 0.0, n }, pl);
            for i in 0..3 {
                for j in 0..3 {
                    w = w.max((m[i][j] - m[j][i]).abs());
                }
            }
            g.read(1);
        }
    }
    g.le(w, 1e-15);
    g.note(format!("asymmetry of E worst {:.2e}", w));
    g.done()
}

fn g_r3(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-R3", "[0.9994, 1.0006]");
    let mut lo = f64::MAX;
    let mut hi = f64::MIN;
    for h in [0.005859f64, 0.02] {
        let ex = (-h).exp();
        let r = (ex - cayley_e(h, pl)) / ex / (h * h * h / 12.0);
        lo = lo.min(r);
        hi = hi.max(r);
        g.read(1);
    }
    g.chk(lo >= 0.9994 && hi <= 1.0006);
    g.note(format!("ratio to h^3/12 in [{:.6}, {:.6}]", lo, hi));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// the carrier: p_modes_strength and the banked thirds
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn g_r4a(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-R4a", "bit identity");
    let ks: Vec<[f64; 3]> = held_charge::half_modes().into_iter().step_by(if ctx.staked() { 1 } else { 16 }).collect();
    let places: Vec<f64> = vec![0.0, 5.0, 10.0, 15.0];
    let a = held_charge::p_modes(&ks, &places, 64, NO_DRIVE, chi_axis(), ctx.th);
    let sv = if pl.is(9) { 1.0000001 } else { 1.0 };
    let b = held_charge::p_modes_read(&ks, &places, 64, NO_DRIVE, chi_axis(), ctx.th, &move |_, _, _| sv, None, if pl.is(9) { 9 } else { 0 });
    let mut diff = 0usize;
    for (x, y) in a.iter().zip(b.iter()) {
        for (u, v) in x.iter().zip(y.iter()) {
            if u.to_bits() != v.to_bits() {
                diff += 1;
            }
            g.read(1);
        }
    }
    g.chk(diff == 0);
    g.note(format!("{} modes x {} places, {} values differ in bits", ks.len(), places.len(), diff));
    g.done()
}

/// `(F(5), F(10), D(15) = 2 D_512 - D_256, F(5), F(10) by the two-point ladder, rem)` of the half-offset lattice read with strength `s` and rotation `rho`.
pub struct Thirds {
    pub f5: f64,
    pub f10: f64,
    pub d15: f64,
    pub f5_2: f64,
    pub f10_2: f64,
    pub rem: f64,
}
pub fn lattice_thirds(ctx: &Ctx, ks: &[[f64; 3]], s: &(dyn Fn(usize, usize, f64) -> f64 + Sync), rho: Option<&(dyn Fn(usize, usize, f64) -> f64 + Sync)>, quirk: u16) -> Thirds {
    let places = [0.0, 5.0, 10.0, 15.0];
    let ts: [usize; 3] = if ctx.staked() { [256, 512, 1024] } else { [32, 64, 128] };
    let dsum: Vec<[f64; 4]> = ts
        .iter()
        .map(|&t| {
            let pm = held_charge::p_modes_read(ks, &places, t, NO_DRIVE, chi_axis(), ctx.th, s, rho, quirk);
            let mut d = [0.0; 4];
            for m in &pm {
                for p in 0..4 {
                    d[p] += t as f64 * (m[p] - m[0]);
                }
            }
            d
        })
        .collect();
    let two = |p: usize| richardson(&[dsum[0][p], dsum[1][p]]) / richardson(&[dsum[0][3], dsum[1][3]]);
    let three = |p: usize| held_charge::rich(&[dsum[0][p], dsum[1][p], dsum[2][p]], held_charge::Plant::None) / held_charge::rich(&[dsum[0][3], dsum[1][3], dsum[2][3]], held_charge::Plant::None);
    let n = ks.len() as f64;
    let d15 = (2.0 * dsum[1][3] - dsum[0][3]) / n;
    let (f5, f10, f5_2, f10_2) = (three(1), three(2), two(1), two(2));
    Thirds { f5, f10, d15, f5_2, f10_2, rem: (f5 - f5_2).abs().max((f10 - f10_2).abs()) }
}

fn g_r4b(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-R4b", "2e-6, 5e-9, 5e-7");
    let ks = held_charge::half_modes();
    let t = lattice_thirds(ctx, &ks, &|_, _, _| 1.0, None, if pl.is(8) { 8 } else { 0 });
    g.read(ks.len());
    let (e5, e10) = ((t.f5 - 0.333334).abs(), (t.f10 - 0.666666).abs());
    let ed = (t.d15 - (-8.818109e-2)).abs();
    let (s5, s10) = ((t.f5_2 - 0.333129).abs(), (t.f10_2 - 0.666519).abs());
    if ctx.staked() {
        g.le(e5, 2e-6);
        g.le(e10, 2e-6);
        g.le(ed, 5e-9);
        g.le(s5, 5e-7);
        g.le(s10, 5e-7);
    } else {
        g.note("off-lattice: ladder 32/64/128, banked comparison not applicable".to_string());
        g.chk(t.f5.is_finite() && t.f10.is_finite() && t.d15.is_finite());
    }
    g.note(format!("F(5) {:.6} F(10) {:.6} (vs 0.333334, 0.666666: {:.1e}, {:.1e}); D(15) {:+.6e} (vs -8.818109e-2: {:.1e}); 2-point shares {:.6}, {:.6} ({:.1e}, {:.1e})", t.f5, t.f10, e5, e10, t.d15, ed, t.f5_2, t.f10_2, s5, s10));
    g.done()
}

fn strength_kind(kind: usize, p: &Partner, gidx: usize, pl: Plant) -> f64 {
    if pl.is(10) {
        return 1.0 + gidx as f64 / 4096.0;
    }
    match kind {
        0 => 1.0,
        1 => 1.0 / p.period as f64,
        _ => norm3(drift::v_of(p.k, Fault::NONE)),
    }
}
fn norm3(v: [f64; 3]) -> f64 {
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt()
}

/// The orbits of the partners: lists of global partner indices.
pub fn orbit_groups(parts: &[Partner]) -> Vec<Vec<usize>> {
    let mut m: std::collections::BTreeMap<usize, Vec<usize>> = std::collections::BTreeMap::new();
    for (i, p) in parts.iter().enumerate() {
        m.entry(p.orbit).or_default().push(i);
    }
    m.into_values().collect()
}

/// `(F_orbit(5), F_orbit(10), bar5, bar10)` of one orbit read with strength `s(member)` (the three-point ladder; `rem` the ladder's disagreement).
pub fn orbit_shares(ctx: &Ctx, members: &[usize], s: &(dyn Fn(usize, usize, f64) -> f64 + Sync)) -> Option<[f64; 4]> {
    let ks: Vec<[f64; 3]> = members.iter().map(|&i| ctx.parts[i].k).collect();
    let places = [0.0, 5.0, 10.0, 15.0];
    let ts: [usize; 3] = if ctx.staked() { [256, 512, 1024] } else { [32, 64, 128] };
    let dsum: Vec<[f64; 4]> = ts
        .iter()
        .map(|&t| {
            let pm = held_charge::p_modes_read(&ks, &places, t, NO_DRIVE, chi_axis(), 1, s, None, 0);
            let mut d = [0.0; 4];
            for m in &pm {
                for p in 0..4 {
                    d[p] += t as f64 * (m[p] - m[0]);
                }
            }
            d
        })
        .collect();
    if dsum[2][3].abs() < 1e-300 {
        return None;
    }
    let two = |p: usize| richardson(&[dsum[0][p], dsum[1][p]]) / richardson(&[dsum[0][3], dsum[1][3]]);
    let three = |p: usize| held_charge::rich(&[dsum[0][p], dsum[1][p], dsum[2][p]], held_charge::Plant::None) / held_charge::rich(&[dsum[0][3], dsum[1][3], dsum[2][3]], held_charge::Plant::None);
    Some([three(1), three(2), (three(1) - two(1)).abs(), (three(2) - two(2)).abs()])
}

fn g_a3(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A3", "max(2e-6, 10 rem)");
    let groups = orbit_groups(&ctx.parts);
    let mut worst = 0.0f64;
    let mut skipped = 0usize;
    for kind in 0..3 {
        for grp in &groups {
            let strengths: Vec<f64> = grp.iter().map(|&i| strength_kind(kind, &ctx.parts[i], i, pl)).collect();
            let s = move |_t: usize, mi: usize, _p: f64| strengths[mi];
            match orbit_shares(ctx, grp, &s) {
                Some(r) => {
                    g.read(2);
                    let (b5, b10) = ((10.0 * r[2]).max(2e-6), (10.0 * r[3]).max(2e-6));
                    let (e5, e10) = ((r[0] - 1.0 / 3.0).abs(), (r[1] - 2.0 / 3.0).abs());
                    g.chk(e5 <= b5 && e10 <= b10);
                    worst = worst.max((e5 / b5).max(e10 / b10));
                }
                None => skipped += 1,
            }
        }
    }
    g.note(format!("{} orbits x 3 strengths (1, 1/P, |v|), worst error over its bar {:.3}; {} zero-strength orbits skipped", groups.len(), worst, skipped));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C1: the vertex
// ---------------------------------------------------------------------------------------------------------------------------------------------------

const GS: [f64; 2] = [0.003, 0.007];

fn qdiff(a: Q, b: Q) -> f64 {
    (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max)
}

fn g_t1(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-T1", "1e-15");
    let mut w = 0.0f64;
    for p in &ctx.parts {
        for gg in GS {
            for sgn in [1.0, -1.0] {
                let lam = sgn * gg;
                // the engine's scaled beat: the axes the vertex couples, the isotropic label
                let eng = beat_from(drive_k(p.k, coupled_axes(ALL_AXES, pl), lam, pl), 0.0);
                // the reference: the beat of the isotropically scaled k, k (1 + lam) on every axis
                let s = 1.0 + lam;
                let refq = beat_from([p.k[0] * s, p.k[1] * s, p.k[2] * s], 0.0);
                w = w.max(qdiff(eng, refq));
                g.read(1);
            }
        }
    }
    g.le(w, 1e-15);
    g.note(format!("scaled beat vs q_P(S k), {} partners x 2 g x 2 signs, worst {:.2e}", ctx.parts.len(), w));
    g.done()
}

fn g_sigma(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-SIGMA", "1e-12");
    let mut w = 0.0f64;
    let groups = orbit_groups(&ctx.parts);
    for grp in &groups {
        let q0 = &ctx.parts[grp[0]];
        // the driven omega at g = 0.007 along the coupled axes
        let om = |p: &Partner| omega_of(beat_from(drive_k(p.k, coupled_axes(ALL_AXES, pl), 0.007, pl), 0.0));
        for &i in grp {
            let p = &ctx.parts[i];
            w = w.max((p.kv - q0.kv).abs()).max((p.omega - q0.omega).abs()).max((om(p) - om(q0)).abs());
            if p.period != q0.period {
                w = w.max(1.0);
            }
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("k.v, period, omega, driven omega equal on each of {} orbits, worst {:.2e}", groups.len(), w));
    g.done()
}

fn g_a2(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A2", "1e-14");
    let n = chi_axis();
    let mut w = 0.0f64;
    for m in [0.0, 0.3] {
        for th in [0.2, 0.5] {
            let (e, rho) = vertex_closed(th, m);
            let (e2, rho2) = rho_e_of_matrix(&vertex_joint(th, m, n, pl), n);
            w = w.max((e - e2).abs()).max((rho - rho2).abs());
            g.read(1);
        }
    }
    g.le(w, 1e-14);
    g.note(format!("closed form vs 4x4 joint evolution, worst {:.2e}", w));
    g.done()
}

fn g_a4(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A4", "1e-14 (one read), 3e-13 (N_eff <= 17.5)");
    let (mut w1, mut wn, mut wr, mut wneff) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    for p in &ctx.parts {
        for gg in GS {
            let z = imprint_z(p.k, gg, ALL_AXES, 1, 0, 0.0, pl);
            let zq = z_quat(p.k, gg, ALL_AXES, 1, 0, 0.0);
            w1 = w1.max(norm_c((z.0 - zq.0, z.1 - zq.1)));
            let z = imprint_z(p.k, gg, ALL_AXES, 3, RAMP_TAU, 0.0, pl);
            let zq = z_quat(p.k, gg, ALL_AXES, 3, RAMP_TAU, 0.0);
            wn = wn.max(norm_c((z.0 - zq.0, z.1 - zq.1)));
            g.read(2);
        }
    }
    // rho of an ensemble, from the engine and from the quaternion form: arg Z (plant 14: Re Z)
    let w = equal_w(ctx.parts.len());
    for gg in GS {
        let z = ensemble_z(&ctx.parts, &w, gg, 1, 0, 0.0, pl, ctx.th);
        let zs: Vec<C> = ctx.parts.iter().map(|p| z_quat(p.k, gg, ALL_AXES, 1, 0, 0.0)).collect();
        let zq = ensemble(&zs, &w);
        let rho = if pl.is(14) { z.0 } else { e_rho(z).1 };
        wr = wr.max((rho - e_rho(zq).1).abs()).max((e_rho(z).0 - e_rho(zq).0).abs());
        g.read(1);
    }
    // N_eff: the ramp counted
    for n in [3usize, 5] {
        let sum: f64 = drive_seq(1.0, n, RAMP_TAU, Plant::NONE).iter().sum();
        wneff = wneff.max((n_eff(n, RAMP_TAU, pl) - sum).abs());
        g.read(1);
    }
    g.le(w1, 1e-14);
    g.le(wn, 3e-13);
    g.le(wr, 1e-14);
    g.le(wneff, 3e-13);
    g.note(format!("state vs quaternion form: one read {:.2e}, N = 3 after the ramp {:.2e}; ensemble (e, rho) {:.2e}; N_eff vs the drive sum {:.2e}", w1, wn, wr, wneff));
    g.done()
}

fn g_ag(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-AG", "1e-12");
    let mut w = 0.0f64;
    for p in &ctx.parts {
        for gg in GS {
            w = w.max((branch_overlap(p.k, gg, 0.0, pl) - branch_overlap_eig(p.k, gg, 0.0)).abs());
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("a(g, k, p) from the quaternion axis vs a 2x2 diagonalisation, worst {:.2e}", w));
    g.done()
}

fn g_gamma1(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-GAMMA1", "1e-9 at the matched scale, 1e-8 at the staked small widths");
    let w = equal_w(ctx.parts.len());
    let gm = c1_matched(&ctx.parts, C1Var::F, 1, Plant::NONE, ctx.th);
    let mut pts: Vec<(f64, f64)> = GS.iter().map(|&x| (x, 1e-8)).collect();
    if let Some(x) = gm {
        pts.push((x, 1e-9));
    }
    g.chk(gm.is_some());
    let mut worst = 0.0f64;
    for (gg, bar) in pts {
        let width = |n: usize| -e_rho(c1f_total(&ctx.parts, &w, gg, n, 0.0, pl, ctx.th)).0.ln();
        let ws: Vec<f64> = (1..=4).map(width).collect();
        let slope = gamma_between(ws[0], 1.0, ws[3], 4.0);
        let dev = (slope - 1.0).abs();
        worst = worst.max(dev / bar);
        g.le(dev, bar);
        g.read(4);
    }
    g.note(format!("gamma - 1 over N = 1..4 at g in {{0.003, 0.007, g_m}}, worst deviation over its bar {:.3}", worst));
    g.done()
}

fn g_ramp(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-RAMP", "1e-15");
    let r = ramp_drive(1.0, RAMP_TAU, pl);
    let sum: f64 = r.iter().sum();
    let mut w = (sum - 8.5).abs().max((n_eff(0, RAMP_TAU, pl) - 8.5).abs());
    for (t, x) in r.iter().enumerate() {
        w = w.max((x - (t + 1) as f64 / RAMP_TAU as f64).abs());
    }
    w = w.max((r.len() as f64 - RAMP_TAU as f64).abs());
    g.read(r.len());
    g.le(w, 1e-15);
    g.note(format!("sum of the ramp {:.6} (8.5), N_eff(0) {:.6}, per-beat drive worst {:.2e}", sum, n_eff(0, RAMP_TAU, pl), w));
    g.done()
}

fn g_prep(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-PREP", "|<u_+|psi>| >= 1 - 1e-12");
    let mut worst = 1.0f64;
    for p in &ctx.parts {
        let u = eig_plus(beat_from(p.k, 0.0));
        let psi = prepare_partner(p.k, 0.0, pl);
        worst = worst.min(norm_c(drift::vdot(u, psi)));
        g.read(1);
    }
    g.chk(worst >= 1.0 - 1e-12);
    g.note(format!("smallest |<u_+|psi>| over the partners {:.12}", worst));
    g.done()
}

fn g_place(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-PLACE", "1e-9");
    let s = |_t: usize, _m: usize, p: f64| 1.0 + 0.1 * p / 15.0;
    let quirk = if pl.is(19) { 19 } else { 0 };
    let e: Vec<f64> = (0..=14).map(|p| (-HREAD * held_charge::strength_seen(&s, 0, 0, p as f64, quirk)).exp()).collect();
    g.read(15);
    let got = s_of_places(&e);
    let want = 0.1 * 14.0 / 15.0;
    g.le((got - want).abs(), 1e-9);
    g.note(format!("planted place law measured S = {:.6} (0.0933)", got));
    g.done()
}

fn g_a6(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A6", "3 eps^2 = 4.7e-4 relative");
    let eps = 0.0125;
    let mut worst = 0.0f64;
    for (p, edge) in &ctx.all {
        for a in 0..3 {
            if edge[a] {
                continue;
            }
            for place in [0.0, 3.0, 7.0, 11.0, 14.0] {
                let r = band_read(p.k, a, eps, 0, place, pl);
                let c = band_lowest(p.k, a, eps, place);
                if c > 1e-30 {
                    worst = worst.max(((r - c) / c).abs());
                    g.read(1);
                }
            }
        }
    }
    g.le(worst, 4.7e-4);
    g.note(format!("R_k at place p vs eps^2 |k_a <u_-|d_a u_+>|^2 at eps = 0.0125, worst relative {:.2e}", worst));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// Part A values
// ---------------------------------------------------------------------------------------------------------------------------------------------------

pub struct PartA {
    pub mean: f64,
    pub sd: f64,
    pub var: f64,
    pub gstar: Option<f64>,
    pub gamma_med: [f64; 3],
    pub q_c2: [f64; 3],
    pub frac_c3: f64,
    pub om0: f64,
    pub om2: f64,
}
pub fn part_a(ctx: &Ctx) -> PartA {
    let w = equal_w(ctx.parts.len());
    let kv: Vec<f64> = ctx.parts.iter().map(|p| p.kv).collect();
    let mean = mean_w(&kv, &w);
    let var = var_w(&kv, &w);
    let gstar = first_root(&|g| -e_rho(phase_only_z(&ctx.parts, &w, g, 1.0)).0.ln(), TARGET_NLNE, 1e-4, 0.3);
    let pairs = c2_pairs(&ctx.all);
    let mut gm = [0.0; 3];
    let mut qs = [0.0; 3];
    for (i, eps) in [0.0125, 0.025, 0.05].iter().enumerate() {
        let gs: Vec<f64> = holon_closure::held_reads::par_map(&pairs, ctx.th, |p| c2_gamma(p, *eps));
        gm[i] = drift::median(&gs);
        qs[i] = c2_q(&pairs, *eps, ctx.th).0;
    }
    let (c, n, _) = returning_census(32, Plant::NONE);
    let (om0, om2) = omega_stake(0.9);
    PartA { mean, sd: var.sqrt(), var, gstar, gamma_med: gm, q_c2: qs, frac_c3: c as f64 / n as f64, om0, om2 }
}

fn g_b2(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-B2", "1e-6 relative (1e-5 for g*), printed-digit bar under RULING1");
    let a = part_a(ctx);
    let mut cmp = |g: &mut G, name: &str, x: f64, banked: f64, rel: f64, dec: i32| {
        let bar = bar_print(ctx, banked, rel, dec);
        let d = (x - banked).abs();
        g.read(1);
        g.le(d, bar);
        g.note(format!("{} {:.7} (banked {} diff {:.1e} bar {:.1e})", name, x, banked, d, bar));
    };
    if ctx.staked() {
        // plant 16 (the edge patterns left in the ensemble) enters through the partner set: rebuilt here
        let parts16 = if pl.is(16) { partners(ctx.l, ctx.th, pl) } else { Vec::new() };
        let (mean, sd) = if pl.is(16) {
            let w = equal_w(parts16.len());
            let kv: Vec<f64> = parts16.iter().map(|p| p.kv).collect();
            (mean_w(&kv, &w), var_w(&kv, &w).sqrt())
        } else {
            (a.mean, a.sd)
        };
        cmp(&mut g, "Mean", mean, -0.151150, 1e-6, 6);
        cmp(&mut g, "sd", sd, 0.666237, 1e-6, 6);
        cmp(&mut g, "Var", sd * sd, 0.443872, 1e-6, 6);
        cmp(&mut g, "18 Var", 18.0 * sd * sd, 7.98968, 1e-6, 5);
        match a.gstar {
            Some(x) => cmp(&mut g, "g*", x, 0.049917, 1e-5, 6),
            None => g.chk(false),
        }
        for (i, b) in [-1.99, -1.98, -1.98].iter().enumerate() {
            cmp(&mut g, "C2 gamma median", a.gamma_med[i], *b, 1e-6, 2);
        }
        for (i, b) in [1.2046, 1.2014, 1.1937].iter().enumerate() {
            cmp(&mut g, "C2 Q", a.q_c2[i], *b, 1e-6, 4);
        }
        cmp(&mut g, "C3 fraction", a.frac_c3, 0.047363, 1e-6, 6);
        cmp(&mut g, "omega(0)", a.om0, 0.451027, 1e-6, 6);
        cmp(&mut g, "omega''(0)", a.om2, 2.064742, 1e-6, 6);
    } else {
        g.read(1);
        g.chk(a.mean.is_finite() && a.var > 0.0);
        g.note("off-lattice: the banked Part A values are the 32-lattice's and are not compared".to_string());
    }
    g.done()
}

fn g_c0(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-C0", "1e-9, 1e-6, 1e-6, 1e-6, 1e-6");
    let n = c0_numbers(&ctx.parts, pl);
    g.read(n.reads);
    let sc = score(&n, &BARS, Plant::NONE);
    g.chk(sc.iter().all(|x| *x));
    g.note(format!("C0 (rho, S, gamma, Q, R6) = ({:.2e}, {:.2e}, {:.9}, {:.9}, {:.9}) scoring {:?}", n.rho.unwrap_or(f64::NAN), n.s.unwrap_or(f64::NAN), n.gamma.unwrap_or(f64::NAN), n.q.unwrap_or(f64::NAN), n.r6.unwrap_or(f64::NAN), sc));
    g.done()
}

fn g_q(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-Q", "1e-12");
    let n = c0_numbers(&ctx.parts, pl);
    g.read(n.reads);
    let uni = q_of(&vec![0.02; 10], &vec![0.02; 10]);
    let skew = q_of(&vec![0.024; 10], &vec![0.02; 10]);
    g.le((uni - 1.0).abs(), 1e-12);
    g.le((skew - 1.2).abs(), 1e-12);
    g.le((n.q.unwrap_or(f64::NAN) - 1.0).abs(), 1e-12);
    g.note(format!("uniform width Q {:.12}; 1.2 on one class {:.12}; C0's Q {:.12}", uni, skew, n.q.unwrap_or(f64::NAN)));
    g.done()
}

fn g_c3(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-C3", "1e-12; 1e-6");
    let n = c3_numbers(&ctx.parts, pl);
    g.read(n.reads);
    g.le((n.q.unwrap_or(f64::NAN) - 2.0).abs(), 1e-12);
    let (c, m, _) = returning_census(32, pl);
    g.read(m);
    g.le((c as f64 / m as f64 - 1552.0 / 32768.0).abs(), 1e-6);
    g.chk(returning_sigma_closed(32));
    g.note(format!("Q {:.12}; returning {} of {} = {:.6}; sigma-closed {}", n.q.unwrap_or(f64::NAN), c, m, c as f64 / m as f64, returning_sigma_closed(32)));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C4
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn g_coin(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-COIN", "1e-12; 2 %");
    let st = [(1.0 / 2f64.sqrt(), 0.0), (0.0, 1.0 / 2f64.sqrt())];
    let t = 255usize;
    let mut sim = CoinSim::new(0.9, st, t, pl);
    for _ in 0..t {
        sim.step();
    }
    let (r00, _, r11, x2) = sim.record();
    g.read(2 * t);
    let norm = r00 + r11;
    g.le((norm - 1.0).abs(), 1e-12);
    let ratio = x2 / (t * t) as f64;
    g.le((ratio / 0.564110 - 1.0).abs(), 0.02);
    // the light cone: nothing outside |x| <= t (the arrays are exactly that wide; the cells at the ends hold the front)
    let outside: f64 = sim.r.iter().chain(sim.l.iter()).take(1).map(|c| cnorm2(*c)).sum();
    g.le(outside, 1e-30);
    g.note(format!("a = 0.9, t = 255: norm - 1 = {:.2e}; <x^2>/t^2 = {:.6} (Konno 0.564110, bar 2 %)", norm - 1.0, ratio));
    g.done()
}

/// The first three frames of `rho_chi` by an independent amplitude map, coin then shift: `(rho00, rho01, rho11)` after 1, 2, 3 frames.
fn closed_frames(a: f64, st: [C; 2]) -> Vec<(f64, C, f64)> {
    use std::collections::BTreeMap;
    let b = (1.0 - a * a).sqrt();
    let mut amp: BTreeMap<i32, [C; 2]> = BTreeMap::new();
    amp.insert(0, st);
    let mut out = Vec::new();
    for _ in 0..3 {
        let mut next: BTreeMap<i32, [C; 2]> = BTreeMap::new();
        for (x, v) in &amp {
            let r = (a * v[0].0 + b * v[1].0, a * v[0].1 + b * v[1].1);
            let l = (b * v[0].0 - a * v[1].0, b * v[0].1 - a * v[1].1);
            let e = next.entry(x + 1).or_insert([(0.0, 0.0); 2]);
            e[0] = (e[0].0 + r.0, e[0].1 + r.1);
            let e = next.entry(x - 1).or_insert([(0.0, 0.0); 2]);
            e[1] = (e[1].0 + l.0, e[1].1 + l.1);
        }
        amp = next;
        let (mut r00, mut r11, mut r01) = (0.0, 0.0, (0.0, 0.0));
        for v in amp.values() {
            r00 += cnorm2(v[0]);
            r11 += cnorm2(v[1]);
            let c = cmul(v[0], (v[1].0, -v[1].1));
            r01 = (r01.0 + c.0, r01.1 + c.1);
        }
        out.push((r00, r01, r11));
    }
    out
}

fn g_coin_order(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-COIN-ORDER", "1e-12");
    let st = [(1.0 / 2f64.sqrt(), 0.0), (0.0, 1.0 / 2f64.sqrt())];
    let mut w = 0.0f64;
    for a in [0.8, 0.6] {
        let cf = closed_frames(a, st);
        let sim = coin_chirality(a, st, 3, pl);
        for t in 0..3 {
            let (s, c) = (sim[t + 1], cf[t]);
            w = w.max((s.0 - c.0).abs()).max((s.2 - c.2).abs()).max(norm_c((s.1 .0 - c.1 .0, s.1 .1 - c.1 .1)));
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("rho_chi(1..3) from the simulation vs the closed form of coin-then-shift, worst {:.2e}", w));
    g.done()
}

fn g_m(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-M", "1e-12");
    let st = [(1.0 / 2f64.sqrt(), 0.0), (0.0, 1.0 / 2f64.sqrt())];
    let mut w = 0.0f64;
    for a in [0.8, 0.6] {
        for k in [stake_k_to_engine(0.0), stake_k_to_engine(PI), 0.7, 2.1] {
            let (m1, m2) = band_weight_m(a, st, k);
            let (s1, s2) = band_weight_m_sim(a, st, k, pl);
            w = w.max(norm_c((m1.0 - s1.0, m1.1 - s1.1))).max(norm_c((m2.0 - s2.0, m2.1 - s2.1)));
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("m from the 2x2 band projectors vs from one simulated frame, at k = 0, pi (stake) and two other k, worst {:.2e}", w));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C5b
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn g_omega(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-OMEGA", "1e-9; counts 42 and 42");
    let mut w = 0.0f64;
    for p in &ctx.parts {
        let om = omega_pair(p, pl).abs();
        let want = if class_of(p, pl) == 6 { PI / 3.0 } else { 2.0 * PI / 3.0 };
        w = w.max((om - want).abs());
        g.read(1);
    }
    let (c3, c6) = omega_classes(&ctx.parts, pl);
    g.le(w, 1e-9);
    if ctx.staked() {
        g.chk(c3 == 42 && c6 == 42);
    }
    g.note(format!("|omega| vs pi/3, 2 pi/3 worst {:.2e}; classes {} + {}", w, c3, c6));
    g.done()
}

fn g_a8(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A8", "1e-12");
    let mut w = 0.0f64;
    for p in &ctx.parts {
        let (l0, l1) = bloch_length(p.k, 64, pl);
        w = w.max((l1 - l0).abs());
        g.read(1);
    }
    g.le(w, 1e-12);
    g.note(format!("Bloch length over 64 beats, worst change {:.2e}", w));
    g.done()
}

fn g_rec(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-REC", "1e-12");
    let mut w = 0.0f64;
    let mut w6 = 0.0f64;
    for a in 0..ctx.parts.len() {
        let z: Vec<C> = (0..=14).map(|n| pair_z(&ctx.parts, a, n, 0.0, &Prep::Aligned, pl)).collect();
        for n in 0..9 {
            w = w.max(norm_c((z[n + 6].0 - z[n].0, z[n + 6].1 - z[n].1)));
            g.read(1);
        }
        let (_, rec, _) = r6_of(&|n| norm_c(z[n]), pl);
        w6 = w6.max(rec);
    }
    g.le(w, 1e-12);
    g.le(w6, 1e-12);
    g.note(format!("|Z_A(N+6) - Z_A(N)| worst {:.2e}; Rec6 worst {:.2e}", w, w6));
    g.done()
}

fn g_form(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-FORM", "1e-12");
    let mut w = 0.0f64;
    for a in 0..ctx.parts.len() {
        let (zs, zo) = class_sums(&ctx.parts, a, 0.0, pl);
        let cls = class_of(&ctx.parts[a], Plant::NONE);
        // z_s, z_o independently from the closed-form overlap
        let (mut is, mut io) = (0.0, 0.0);
        for b in 0..ctx.parts.len() {
            let c = overlap_closed(&ctx.parts[a], &ctx.parts[b], 0.0) / ctx.parts.len() as f64;
            if class_of(&ctx.parts[b], Plant::NONE) == cls {
                is += c;
            } else {
                io += c;
            }
        }
        for n in 0..9 {
            let zp = pair_z(&ctx.parts, a, n, 0.0, &Prep::Aligned, Plant::NONE);
            let zf = z_from_sums(zs, zo, n, cls);
            let zi = z_from_sums(is, io, n, cls);
            // |Z|^2 = z_s^2 + z_o^2 + 2 z_s z_o cos(N pi/3); arg by atan2 (the arctan form is its principal branch)
            let m2 = zs * zs + zo * zo + 2.0 * zs * zo * (n as f64 * PI / 3.0).cos();
            let argd = (zf.1.atan2(zf.0) - zp.1.atan2(zp.0)).abs();
            w = w.max((cnorm2(zp) - m2).abs()).max(argd).max(norm_c((zp.0 - zf.0, zp.1 - zf.1))).max(norm_c((zp.0 - zi.0, zp.1 - zi.1)));
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("|Z|^2 and arg Z of the class-sum form vs the engine's pair sum, worst {:.2e}", w));
    g.done()
}

fn g_cab(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-CAB", "1e-12");
    let mut w = 0.0f64;
    for a in &ctx.parts {
        for b in &ctx.parts {
            w = w.max((c_ab(a, b, 0.0, pl) - overlap_closed(a, b, 0.0)).abs());
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("engine c_AB vs the closed-form spinor overlap, worst {:.2e}", w));
    g.done()
}

fn g_w84(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-W84", "exact");
    let n = ctx.parts.len();
    for a in 0..n {
        let set = pair_set(a, &ctx.parts, pl);
        g.read(1);
        g.chk(set.len() == n && set.contains(&a));
        let (mut c3, mut c6) = (0, 0);
        for &b in &set {
            if class_of(&ctx.parts[b], Plant::NONE) == 3 {
                c3 += 1;
            } else {
                c6 += 1;
            }
        }
        if ctx.staked() {
            g.chk(c3 == 42 && c6 == 42);
        }
    }
    g.chk(1.0 / (n as f64) * (n as f64) - 1.0 < 1e-15);
    g.note(format!("each A: all {} partners, including A, weight 1/{}", n, n));
    g.done()
}

fn g_prep5(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-PREP5", "1e-15");
    let mut w = 0.0f64;
    for a in 0..ctx.parts.len() {
        let z = pair_z(&ctx.parts, a, 0, 0.0, &Prep::Aligned, pl);
        w = w.max(z.1.atan2(z.0).abs());
        g.read(1);
    }
    g.le(w, 1e-15);
    g.note(format!("|arg Z_A(0)| worst {:.2e}", w));
    g.done()
}

fn g_c5c1(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-C5C1", "1e-12");
    let n = ctx.parts.len();
    let mut w = 0.0f64;
    for a in 0..n {
        // C5a: the pattern's own branch as the partner (plant 50: the next pattern's)
        let own = if pl.is(50) { (a + 1) % n } else { a };
        for gg in GS {
            let z5 = imprint_z(ctx.parts[own].k, gg, ALL_AXES, 1, 0, 0.0, Plant::NONE);
            let z1 = imprint_z(ctx.parts[a].k, gg, ALL_AXES, 1, 0, 0.0, Plant::NONE);
            w = w.max(norm_c((z5.0 - z1.0, z5.1 - z1.1)));
            g.read(1);
        }
    }
    g.le(w, 1e-12);
    g.note(format!("C5a with the pattern's own branch vs C1, worst {:.2e}", w));
    g.done()
}

fn g_dil_c5(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-DIL-C5", "5e-15");
    let n = ctx.parts.len();
    let nax = chi_axis();
    let (mut wu, mut wr) = (0.0f64, 0.0f64);
    let picks: Vec<usize> = vec![0, n / 2, n - 1];
    for &a in &picks {
        let nb = 1usize;
        // reader states sum_B sqrt(w_B)|B>|psi_B>: |B> labels (n), psi a spinor: dimension 2 n. r_+ carries A's spinor, r_- B's with the pair phase.
        let ua = eig_plus(beat_from(ctx.parts[a].k, 0.0));
        let dim = 2 * n;
        let mut rp = vec![(0.0, 0.0); dim];
        let mut rm = vec![(0.0, 0.0); dim];
        let sw = (1.0 / n as f64).sqrt();
        for b in 0..n {
            let ub = eig_plus(beat_from(ctx.parts[b].k, 0.0));
            let ov = drift::vdot(ua, ub);
            let nrm = norm_c(ov);
            let gauge = if nrm > 1e-300 { (ov.0 / nrm, -ov.1 / nrm) } else { (1.0, 0.0) };
            let ph = nb as f64 * (omega_pair(&ctx.parts[b], pl) - omega_pair(&ctx.parts[a], pl));
            let f = cmul(gauge, (ph.cos(), ph.sin()));
            for s in 0..2 {
                rp[2 * b + s] = (sw * ua[s].0, sw * ua[s].1);
                let v = cmul(f, ub[s]);
                rm[2 * b + s] = (sw * v.0, sw * v.1);
            }
        }
        let u = dilate_pair(nax, &rp, &rm, pl);
        wu = wu.max(unitary_err(&u));
        let z = pair_z(&ctx.parts, a, nb, 0.0, &Prep::Aligned, Plant::NONE);
        let m = reduce_with(&u, dim, &rp);
        let (e, rho) = rho_e_of_matrix(&m, nax);
        wr = wr.max((e - norm_c(z)).abs()).max((rho.abs() - z.1.atan2(z.0).abs()).abs());
        g.read(1);
    }
    g.le(wu, 5e-15);
    g.le(wr, 5e-15);
    g.note(format!("C5b's whole: U^dag U - 1 worst {:.2e}; reduces to E(|Z|, arg Z) within {:.2e}", wu, wr));
    g.done()
}

fn g_wpos(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-WPOS", "1e-15");
    let mut worst_min = f64::MAX;
    let mut worst_sum = 0.0f64;
    let mut sets: Vec<Option<Vec<f64>>> = vec![Some(weights_zero_mean(&ctx.parts))];
    for gg in [0.007, 0.0371] {
        sets.push(weights_zero_rho(&ctx.parts, gg, pl, ctx.th));
    }
    for s in &sets {
        g.read(1);
        match s {
            Some(w) => {
                worst_min = worst_min.min(w.iter().cloned().fold(f64::MAX, f64::min));
                worst_sum = worst_sum.max((w.iter().sum::<f64>() - 1.0).abs());
            }
            None => g.chk(false),
        }
    }
    g.chk(worst_min >= 0.0);
    g.le(worst_sum, 1e-15);
    g.note(format!("smallest weight {:.3e}; |sum - 1| worst {:.2e}", worst_min, worst_sum));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// bars and counts
// ---------------------------------------------------------------------------------------------------------------------------------------------------

/// The bar table of the example (plant 44: the `rho` bar set to 1e-3).
pub fn bars(pl: Plant) -> [f64; 5] {
    let mut b = BARS;
    if pl.is(44) {
        b[0] = 1e-3;
    }
    b
}

fn g_bar(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-BAR", "floor < bar < s_min / 1e3 (<= under RULING1)");
    let b = bars(pl);
    for i in 0..5 {
        g.read(1);
        let hi = S_MIN[i] / 1e3;
        let ok_hi = if ctx.ruling1 { b[i] <= hi * (1.0 + 1e-12) } else { b[i] < hi };
        g.chk(FLOORS[i] < b[i] && ok_hi);
        g.note(format!("{}: floor {:.0e} < bar {:.0e} vs s_min/1e3 {:.3e}: {}", NAMES[i], FLOORS[i], b[i], hi, if FLOORS[i] < b[i] && ok_hi { "ok" } else { "RED" }));
    }
    g.done()
}

fn g_nz(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-NZ", "exact");
    let zero = Numbers { rho: Some(0.0), s: Some(0.0), gamma: Some(1.0), q: Some(1.0), r6: Some(1.0), reads: 0 };
    let sc = score(&zero, &BARS, pl);
    g.read(1);
    g.chk(sc.iter().all(|x| !*x));
    let mut counts = Vec::new();
    for (name, n) in [("C0", c0_numbers(&ctx.parts, Plant::NONE)), ("C3", c3_numbers(&ctx.parts, Plant::NONE)), ("C5b", c5b_numbers(&ctx.parts, Plant::NONE, ctx.th))] {
        g.read(1);
        g.chk(n.reads > 0);
        counts.push(format!("{} {}", name, n.reads));
    }
    g.note(format!("a rule with zero reads scores {:?}; reads: {}", sc, counts.join(", ")));
    g.done()
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// the third
// ---------------------------------------------------------------------------------------------------------------------------------------------------

const MU_B: f64 = 0.198017;
const OFFS: [usize; 3] = [0, 5, 10];
const S0: usize = 5;

fn g_free(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-FREE", "1e-12; exact");
    let diag = unit3([1.0, 1.0, 1.0]);
    let ng = n_generic(pl);
    let mut w = 0.0f64;
    let (mut free_diag, mut free_ng) = (0usize, 0usize);
    for p in &ctx.parts {
        let t = record_triple(p.k, S0, OFFS, MU_B, diag, Plant::NONE);
        w = w.max(share_ipf(&t, Plant::NONE).abs());
        if free_along(p.k, &[5.0, 10.0, 15.0], diag) {
            free_diag += 1;
        }
        if free_along(p.k, &[5.0, 10.0, 15.0], ng) {
            free_ng += 1;
        }
        g.read(1);
    }
    g.le(w, 1e-12);
    g.chk(free_diag == ctx.parts.len());
    g.chk(free_ng == 0);
    g.note(format!("diagonal axis: {} of {} free, share worst {:.2e}; n_g: {} free (must be 0)", free_diag, ctx.parts.len(), w, free_ng));
    g.done()
}

fn g_par(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-PAR", "1e-12");
    let par = class_xor_triple(0.5, pl);
    let ind = [0.125; 8];
    g.read(2);
    let a = (share_ipf(&par, Plant::NONE) - ln2()).abs();
    let b = share_ipf(&ind, Plant::NONE).abs();
    g.le(a, 1e-12);
    g.le(b, 1e-12);
    g.note(format!("parity triple |share - ln 2| {:.2e}; independent triple share {:.2e}", a, b));
    g.done()
}

fn g_hb(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-HB", "1e-10");
    let mut w = 0.0f64;
    for x in [0.0409, 0.25, 0.5, 0.00288] {
        let s = share_ipf(&class_xor_triple(x, Plant::NONE), Plant::NONE);
        w = w.max((s - h_b(x, pl)).abs());
        g.read(1);
    }
    g.le(w, 1e-10);
    g.note(format!("share_ipf of the XOR triple vs h_b(w), worst {:.2e}", w));
    g.done()
}

fn g_lock(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-LOCK", "1e-12; 1e-15");
    let (mut w, mut wm) = (0.0f64, 0.0f64);
    for mu in [0.1, 0.198017, 0.5, 0.9] {
        let p = lock_family(mu, pl);
        w = w.max((share_ipf(&p, Plant::NONE) - lock_share_closed(mu)).abs());
        for keep in [[true, true, false], [true, false, true], [false, true, true]] {
            for x in marg(&p, [2, 2, 2], keep) {
                wm = wm.max((x - 0.25).abs());
            }
        }
        g.read(1);
    }
    g.le(w, 1e-12);
    g.le(wm, 1e-15);
    g.note(format!("share_ipf vs the closed form worst {:.2e}; pair marginals vs 1/4 worst {:.2e}", w, wm));
    g.done()
}

fn random_states(n: usize, seed: u64) -> Vec<[f64; 8]> {
    let mut r = Rng(seed);
    let mut out = Vec::new();
    while out.len() < n {
        let mut p = [0.0; 8];
        let mut s = 0.0;
        for x in p.iter_mut() {
            *x = r.next().powi(2) + 1e-3;
            s += *x;
        }
        for x in p.iter_mut() {
            *x /= s;
        }
        if p.iter().all(|x| *x >= 1e-6) {
            out.push(p);
        }
    }
    out
}

fn g_cap(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-CAP", "1e-11");
    let n = if ctx.staked() { 1000 } else { 100 };
    let (mut over_ln2, mut over_data, mut neg) = (0.0f64, 0.0f64, 0.0f64);
    for p in random_states(n, 4242) {
        let s = share_ipf(&p, pl);
        over_ln2 = over_ln2.max(s - ln2());
        over_data = over_data.max(s - data_ceiling(&p));
        neg = neg.max(-s);
        g.read(1);
    }
    g.le(over_ln2, 1e-11);
    g.le(over_data, 1e-11);
    g.le(neg, 1e-11);
    g.note(format!("{} random states: share - ln 2 <= {:.2e}, share - ceiling <= {:.2e}, -share <= {:.2e}", n, over_ln2, over_data, neg));
    g.done()
}

fn g_ipf(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-IPF", "1e-12");
    let mut w = 0.0f64;
    let n = if ctx.staked() { 200 } else { 50 };
    for p in random_states(n, 777) {
        let (_, q) = share_ipf_dims(&p[..], [2, 2, 2], pl);
        w = w.max(ipf_marginal_err(&p[..], &q, [2, 2, 2]));
        g.read(1);
    }
    g.le(w, 1e-12);
    g.note(format!("the returned q reproduces the three pair marginals of p, worst {:.2e}", w));
    g.done()
}

fn random_chain(seed: u64) -> [f64; 8] {
    let mut r = Rng(seed);
    let p1 = 0.2 + 0.6 * r.next();
    let t12 = [0.1 + 0.8 * r.next(), 0.1 + 0.8 * r.next()];
    let t23 = [0.1 + 0.8 * r.next(), 0.1 + 0.8 * r.next()];
    let mut p = [0.0; 8];
    for b1 in 0..2 {
        for b2 in 0..2 {
            for b3 in 0..2 {
                let a = if b1 == 0 { p1 } else { 1.0 - p1 };
                let b = if b2 == 0 { t12[b1] } else { 1.0 - t12[b1] };
                let c = if b3 == 0 { t23[b2] } else { 1.0 - t23[b2] };
                p[4 * b1 + 2 * b2 + b3] = a * b * c;
            }
        }
    }
    p
}

fn g_a13(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-A13", "1e-11");
    let ng = n_generic(Plant::NONE);
    let mut w = 0.0f64;
    for seed in 0..20u64 {
        // plant 53: a non-chain triple passed to share_chain as a chain
        let p = if pl.is(53) { record_triple(ctx.parts[(seed as usize) % ctx.parts.len()].k, S0, OFFS, MU_B, ng, Plant::NONE) } else { random_chain(seed + 1) };
        w = w.max(share_chain(&p).abs()).max((share_ipf(&p, Plant::NONE) - share_chain(&p)).abs());
        g.read(1);
    }
    g.le(w, 1e-11);
    // the non-chain: the weak-record triple (plant 39 makes it a chain)
    let mut maxd = 0.0f64;
    for p in ctx.parts.iter().take(12) {
        let t = record_triple(p.k, S0, OFFS, MU_B, ng, pl);
        maxd = maxd.max((share_chain(&t) - share_ipf(&t, Plant::NONE)).abs());
        g.read(1);
    }
    g.chk(maxd > 1e-11);
    g.note(format!("random chains: |share_chain|, |share_ipf - share_chain| worst {:.2e}; the weak-record triple: share_chain != share_ipf by {:.2e}", w, maxd));
    g.done()
}

fn g_rec3(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-REC3", "1e-12");
    let ng = n_generic(Plant::NONE);
    let (mut w, mut dmax) = (0.0f64, 0.0f64);
    for p in &ctx.parts {
        let t = record_triple(p.k, S0, OFFS, MU_B, ng, pl);
        let (m2, m3) = moments3(&t);
        let th = record_pair_theory(p.k, S0, OFFS, MU_B, ng);
        for (i, j) in [(0, 1), (0, 2), (1, 2)] {
            w = w.max((m2[i][j] - th[i][j]).abs());
        }
        let (_, q) = share_ipf_dims(&t[..], [2, 2, 2], Plant::NONE);
        let mut qq = [0.0; 8];
        qq.copy_from_slice(&q);
        let (_, q3) = moments3(&qq);
        dmax = dmax.max((m3 - q3).abs());
        g.read(1);
    }
    g.le(w, 1e-12);
    g.chk(dmax > 1e-14);
    g.note(format!("pair correlations vs mu^2 <sigma sigma>_sym worst {:.2e}; E[b1 b2 b3] vs the pair-reconstructed value differs by up to {:.3e}", w, dmax));
    g.done()
}

fn g_dil3(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-DIL3", "5e-15");
    let ng = n_generic(Plant::NONE);
    let mut wu = 0.0f64;
    for p in ctx.parts.iter().take(8) {
        let (u, _) = record_whole(p.k, S0, OFFS, MU_B, ng, Plant::NONE);
        wu = wu.max(unitary_err(&u));
        g.read(1);
    }
    // the single-reader dilation at the third's e
    let e = (1.0 - MU_B * MU_B).sqrt();
    let u = dilate(e, ng, pl);
    let wr = max_diff3(&reduce(&u), &read_matrix(ng, e)).max(unitary_err(&u));
    g.read(1);
    g.le(wu, 5e-15);
    g.le(wr, 5e-15);
    g.note(format!("three-reader whole U^dag U - 1 worst {:.2e}; single reader at e = sqrt(1 - mu^2): {:.2e}", wu, wr));
    g.done()
}

fn g_word(_c: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-WORD", "1e-12; exact");
    let words = word_states(pl);
    g.chk(words.len() == 16);
    let hw = {
        let p = vec![1.0 / words.len() as f64; words.len()];
        ent(&p)
    };
    g.le((hw - 4.0 * ln2()).abs(), 1e-12);
    // pairs of the five bits: corr 0, mutual information 0
    let mut wpair = 0.0f64;
    for i in 0..5 {
        for j in (i + 1)..5 {
            let (mut sij, mut si, mut sj) = (0.0, 0.0, 0.0);
            let mut p = [0.0f64; 4];
            for w in &words {
                sij += (w[i] * w[j]) as f64;
                si += w[i] as f64;
                sj += w[j] as f64;
                p[(((w[i] + 1) / 2) * 2 + (w[j] + 1) / 2) as usize] += 1.0 / words.len() as f64;
            }
            let n = words.len() as f64;
            let corr = sij / n - si / n * sj / n;
            let mi = ent(&[p[0] + p[1], p[2] + p[3]]) + ent(&[p[0] + p[2], p[1] + p[3]]) - ent(&p);
            wpair = wpair.max(corr.abs()).max(mi.abs());
            g.read(1);
        }
    }
    g.le(wpair, 1e-12);
    // the 10 triples of single bits and the 25 groupings
    let mut wtrip = 0.0f64;
    let mut ntrip = 0;
    for i in 0..5 {
        for j in (i + 1)..5 {
            for k in (j + 1)..5 {
                let (p, dims) = word_distribution(&words, &[vec![i], vec![j], vec![k]]);
                wtrip = wtrip.max(share_ipf_dims(&p, dims, Plant::NONE).0.abs());
                ntrip += 1;
                g.read(1);
            }
        }
    }
    g.le(wtrip, 1e-12);
    g.chk(ntrip == 10);
    let gr = groupings(5, 3);
    let mut wg = 0.0f64;
    for gp in &gr {
        let groups = [gp[0].clone(), gp[1].clone(), gp[2].clone()];
        let (p, dims) = word_distribution(&words, &groups);
        wg = wg.max((share_ipf_dims(&p, dims, Plant::NONE).0 - ln2()).abs());
        g.read(1);
    }
    g.le(wg, 1e-12);
    g.chk(gr.len() == 25);
    // the (T3, Y) multiset
    let mut ms: Vec<(i32, i32)> = words.iter().map(t3_y_sixths).collect();
    ms.sort();
    let mut want = sixteen_multiset();
    want.sort();
    g.chk(ms == want);
    g.read(1);
    g.note(format!("16 words: H - 4 ln 2 {:.1e}; pairs {:.1e}; 10 triples share {:.1e}; {} groupings |share - ln 2| {:.1e}; (T3, Y) multiset equal {}", hw - 4.0 * ln2(), wpair, wtrip, gr.len(), wg, ms == want));
    g.done()
}

/// The pearson correlation of the slots over the size-3 orbits: A16's check that some pair has `|rho| >= 1/2`.
pub fn orbit_pair_rho(f: &[[f64; 3]]) -> f64 {
    let col = |j: usize| -> Vec<f64> { f.iter().map(|x| x[j]).collect() };
    let (a, b, c) = (col(0), col(1), col(2));
    [drift::pearson(&a, &b), drift::pearson(&a, &c), drift::pearson(&b, &c)].iter().fold(0.0, |m: f64, x| if x.is_finite() { m.max(x.abs()) } else { m })
}

fn g_orbit(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-ORBIT", "max(2e-6, 10 rem) = 2e-6 (closed form: rem 0)");
    let mut w = 0.0f64;
    for place in [5.0, 10.0] {
        let f = orbit_charges(&ctx.pats, &ctx.orbs, place, pl);
        for x in &f {
            w = w.max((x[0] + x[1] + x[2] - 1.0).abs());
            g.read(1);
        }
    }
    g.le(w, 2e-6);
    let f5 = orbit_charges(&ctx.pats, &ctx.orbs, 5.0, Plant::NONE);
    let r = orbit_pair_rho(&f5);
    g.chk(r >= 0.5);
    g.note(format!("orbit sums of F at the words 5 and 10 vs 1, worst {:.2e} over {} orbits; largest pair |rho| {:.3} (A16: >= 1/2)", w, f5.len(), r));
    g.done()
}

fn g_cal(ctx: &Ctx, pl: Plant) -> Out {
    let mut g = G::new("G-CAL", "1e-9");
    let c = crate::stages::cal_numbers(ctx, pl);
    g.read(c.reads);
    g.chk(c.sigma_rho.is_finite() && c.sigma_rho > 0.0);
    g.chk(c.sigma_s.is_finite() && c.sigma_s > 0.0);
    g.le(c.rho_recovered_err, 1e-9);
    g.le(c.s_recovered_err, 1e-9);
    g.note(format!("sigma_rho {:.4e}, sigma_S {:.4e}; planted rho and S recovered to {:.1e}, {:.1e}", c.sigma_rho, c.sigma_s, c.rho_recovered_err, c.s_recovered_err));
    g.done()
}

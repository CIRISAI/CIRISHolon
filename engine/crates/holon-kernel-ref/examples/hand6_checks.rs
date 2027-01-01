//! HAND-6's host gates (`conformance/unify/HAND6_STAKE.md`, frozen): the instrument's `S` (HAND-5's certified point through
//! `holon_kernel_ref::hand5::eval5`, the driver's Richardson pair and step rule, SPEC_HAND6_DRIVE section 1) against the referee
//! (`holon_unify::hand6`, `hand6_jet`). Each subcommand prints its gate's numbers, its verdict, and no value of an integral.
//!   gz0 <lam>            the gap's minima, the strips, the grids, the ridges' bound at HAND-1's 20 points
//!   gz1 <lam> [--plant-onesided | --plant-phi1 | --plant-coef]   1,400 modes, 12 combinations, instrument against the jet,
//!                        the bar on the mode's scale (HAND6_AMEND1)
//!   gz2 <lam> [--plant-hball | --plant-shift]     (i) the origin's form, (ii) the inner limit
//!   gz2iv [--plant-co]   (iv) the constants
//!   gz4 [--plant-nf]     the record at lam = 0: the 36 nodes' weights and their sum
//!   gz8ii <lam>          the 35 gapped nodes' means at rho = 1e-2 and 1e-3
//!   gz8i <lam> <g_bar> <N>...   the gap at every point the read evaluates with |k|_T >= r_c
//!   gap <lam>            the half-gap at the closing node (for P-Z0)
//! HAND-9 amendment 3, on the forms 9, 10, 11 (`--form w --layout path`): gz1's step is the read's own, its box's least side in it,
//! with 200 modes on the nodes' spheres; gz2 (ii) reads the limit; gz8ii <lam> [table lam] takes each node's own radii; and
//!   gz8box <lam> <g_f> <order>... [--halved order] [--drop (pi,pi,pi)]   the gap at every point of the layout and of the origin's two
//!                                      balls, by region; at the order named, and on the main ball, the halved line's steps too
use holon_kernel_ref::hand5::eval5;
use holon_unify::hand6::*;
use holon_unify::hand9_box::{holder, node_table, read_layout, sphere_modes, Cell, Node};
use std::sync::atomic::{AtomicI32, AtomicUsize, Ordering};
use std::sync::{Mutex, OnceLock};

/// HAND-8 (SPEC_HAND6_DRIVE_AMEND3): the form word every gate here reads with (`--form w`, default 0, HAND-6's).
static WORD: AtomicI32 = AtomicI32::new(0);
fn word() -> i32 { WORD.load(Ordering::Relaxed) }
fn form() -> Form { Form::of_word(word()).expect("a form word") }
fn tag() -> String { if word() == 0 { String::new() } else { format!(" [form {}]", word()) } }
use holon_unify::hand6_jet::{jet_q2, JetPlant};
use std::f64::consts::PI;

fn wrap(x: f64) -> f64 { (x + PI).rem_euclid(2.0 * PI) - PI }

const HMAX: f64 = 0.0009765625;

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
    fn dir(&mut self) -> [f64; 3] {
        let c = 2.0 * self.u() - 1.0;
        let p = 2.0 * PI * self.u();
        let s = (1.0 - c * c).sqrt();
        [s * p.cos(), s * p.sin(), c]
    }
}

/// HAND-9 amendment 2, section 4 item 6: the cap is `2^-11` on the kept forms, `2^-10` on `0, 3, 5`.
fn hmax() -> f64 { if word() & 0xff >= 9 { 0.5 * HMAX } else { HMAX } }
fn step_rule(r: f64) -> f64 { let h = r / 64.0; if h < hmax() { h } else { hmax() } }

/// HAND-9 amendment 3: the layout whose boxes set the step.
static LAY: OnceLock<Vec<Cell>> = OnceLock::new();
/// The read's own step at a mode: with a layout its box's least side enters (SPEC_HAND6_DRIVE_AMEND6 section 3).
fn step_at(k: [f64; 3]) -> f64 {
    let h = step_rule(torus_r(k));
    match LAY.get().and_then(|c| holder(c, k).map(|i| c[i].1)) {
        Some(s) => h.min(s[0].min(s[1]).min(s[2]) / 64.0),
        None => h,
    }
}
fn kept() -> bool { word() & 0xff >= 9 }
/// The nodes of HAND-9's table with `g_n < 0.1`.
fn balled(lam: f64) -> Vec<Node> { node_table(form(), lam).into_iter().filter(|n| n.g < 0.1).collect() }

/// `f(0..n)` on four threads, in order.
fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let (next, out) = (AtomicUsize::new(0), Mutex::new((0..n).map(|_| None).collect::<Vec<Option<T>>>()));
    std::thread::scope(|sc| { for _ in 0..4 { sc.spawn(|| loop {
        let i = next.fetch_add(1, Ordering::Relaxed);
        if i >= n { break; }
        let v = f(i);
        out.lock().unwrap()[i] = Some(v);
    }); } });
    out.into_inner().unwrap().into_iter().map(|x| x.unwrap()).collect()
}

/// The point's real part.
fn pt(lam: f64, f: usize, q: [f64; 3], k: [f64; 3], plants: i32) -> f64 {
    holon_kernel_ref::hand5::eval5f(word(), f as i32, plants, lam, q, k).expect("refused")[0]
}

/// The instrument's `T[f][x]` at `k` with step `h` (SPEC_HAND6_DRIVE section 1).
fn inst_t(lam: f64, f: usize, x: usize, k: [f64; 3], h: f64, onesided: bool) -> f64 {
    let q = |v: f64| { let mut q = [0.0; 3]; q[x] = v; q };
    let i0 = pt(lam, f, [0.0; 3], k, 0);
    let (ip, im) = (pt(lam, f, q(h), k, 0), pt(lam, f, q(-h), k, 0));
    if onesided { return ((2.0 * (ip - i0)) / (h * h)) / 2.0; }
    let h2 = h * 0.5;
    let (ip2, im2) = (pt(lam, f, q(h2), k, 0), pt(lam, f, q(-h2), k, 0));
    let sh = ((ip + im) - 2.0 * i0) / (2.0 * (h * h));
    let sh2 = ((ip2 + im2) - 2.0 * i0) / (2.0 * (h2 * h2));
    (4.0 * sh2 - sh) / 3.0
}

/// `S_{j,a}(k) = -T[0][a] / 6 - T[a + 1][j] / 6` with step `h`.
fn s_ja(lam: f64, j: usize, a: usize, k: [f64; 3], h: f64) -> f64 {
    -inst_t(lam, 0, a, k, h, false) / 6.0 - inst_t(lam, a + 1, j, k, h, false) / 6.0
}

fn pairs() -> Vec<(usize, usize)> { (0..3).flat_map(|j| [((j + 1) % 3), ((j + 2) % 3)].into_iter().map(move |a| (j, a))).collect() }

fn add(a: [f64; 3], b: [f64; 3], s: f64) -> [f64; 3] { [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]] }

fn ridge_points() -> Vec<[f64; 3]> {
    // HAND-1's records (conformance/unify/hand1_runs/DRIVE3_POINTWISE2.txt): the climbs' starts about (pi/3) e_0 and (pi/3) e_1
    // (the node itself and the one low peak at |d| = 0.41 left out) and the two polished off-axis ends
    let n0 = [PI / 3.0, 0.0, 0.0];
    let n1 = [0.0, PI / 3.0, 0.0];
    let d0 = [[-0.113, -0.425, 0.425], [-0.113, 0.425, -0.425], [-0.125, -0.450, 0.438], [-0.125, 0.450, -0.438], [-0.138, -0.463, 0.463], [-0.138, 0.463, -0.463]];
    let d1 = [[0.250, -0.038, -0.238], [-0.250, -0.038, 0.238], [-0.288, -0.050, 0.288], [0.288, -0.050, -0.288], [-0.413, -0.100, 0.388], [0.413, -0.100, -0.388],
              [-0.325, -0.063, 0.313], [0.325, -0.063, -0.313], [0.388, -0.088, -0.375], [-0.388, -0.088, 0.375], [0.363, -0.075, -0.338], [-0.363, -0.075, 0.338]];
    let mut v: Vec<[f64; 3]> = d0.iter().map(|d| add(n0, *d, 1.0)).collect();
    v.extend(d1.iter().map(|d| add(n1, *d, 1.0)));
    v.push(add(n1, [-0.65375, -0.38096, 0.66624], 1.0));
    v.push(add(n1, [0.65375, -0.38096, -0.66624], 1.0));
    v
}

fn gz0(lam: f64) -> bool {
    let mins = gap_minima_f(form(), lam, 60, 0.3);
    println!("G-Z0 lam {lam}: {} minima of the half-gap off the origin (|k|_T > 0.3) on a 60^3 grid, polished", mins.len());
    let mut shown = Vec::new();
    for m in &mins { let g = (m.gap * 1e5).round() / 1e5; if !shown.contains(&g) && shown.len() < 6 { shown.push(g);
        let cnt = mins.iter().filter(|x| (x.gap - m.gap).abs() < 1e-7).count();
        println!("  half-gap {:.5} x {cnt} at ({:.4}, {:.4}, {:.4}) pi", m.gap, m.k[0] / PI, m.k[1] / PI, m.k[2] / PI); } }
    let g = mins[0].gap;
    let (s_min, fam, q01, med, failed, failed_gap) = strips_f(form(), lam, &mins, 48, 512, 0.9);
    let delta = s_min.min(fam);
    let (n, np, npp) = grids(delta);
    println!("  strips: through the minima {:.5}; the 3 x 48^2 family smallest {:.5}, 1 % {:.4}, median {:.4}; delta {:.5}; N = {n}, N' = {np}, N'' = {npp}; Newton runs not converged {failed} (smallest half-gap at their seeds {failed_gap:.4})", s_min, fam, q01, med, delta);
    let rp = ridge_points();
    let (mut worst_excess, mut bmin, mut gmin, mut gmax) = (f64::INFINITY, f64::INFINITY, f64::INFINITY, 0.0f64);
    for k in &rp {
        let hg = half_gap_f(form(), lam, *k);
        let b = ridge_bound_f(form(), lam, *k);
        worst_excess = worst_excess.min(hg - b);
        bmin = bmin.min(b);
        let gg = turn_g(*k);
        gmin = gmin.min(gg);
        gmax = gmax.max(gg);
    }
    println!("  ridges: {} points, G {:.3} to {:.3}; smallest half-gap minus the bound {:.3e} (>= -1e-12); smallest bound {:.4} (>= 0.95)", rp.len(), gmin, gmax, worst_excess, bmin);
    let ok_g = g >= 0.05;
    // HAND8_AMEND2: F3's ridges are held by the strip (the three axis lines through each ridge point at least delta_f), F5's
    // and F0's by the bound
    let ok_r = if form() == Form::F3 {
        let mut sr = f64::INFINITY;
        for k in &rp { for d in 0..3 { let mut p = *k; let t0 = p[d]; p[d] = 0.0; let x = strip_at_f(form(), lam, p, d, t0); if x.is_finite() { sr = sr.min(x); } } }
        println!("  ridges held by the strip (HAND8_AMEND2): the axis lines through the 20 points {:.5} against delta {:.5}; half-gap there {:.4} against g {:.5}",
            sr, delta, rp.iter().map(|k| half_gap_f(form(), lam, *k)).fold(f64::INFINITY, f64::min), g);
        worst_excess >= -1e-12 && sr >= delta
    } else { worst_excess >= -1e-12 && bmin >= 0.95 };
    let (rg, rd) = match form() { Form::F0 => (0.11104, 0.0687), Form::F3 => (0.73792, 0.26806), Form::F5 => (0.24369, 0.09440), Form::K9 | Form::K10 | Form::K11 => unreachable!() };
    let ok_ref = if lam == 1.0 { (g - rg).abs() <= 1e-4 && (delta - rd).abs() <= 1e-4 } else { true };
    println!("  g_lam {:.5} ({:.3e}) >= 0.05: {}; ridge clause: {}; at lam = 1 the survey's {} and {} within 1e-4: {}",
        g, g, if ok_g { "green" } else { "NOT READ" }, if ok_r { "green" } else { "RED" }, rg, rd, if ok_ref { "green" } else { "RED" });
    println!("  r_c = max(0.1, 2 g / 3) = {:.4}; 0.99 g = {:.5}", (2.0 * g / 3.0).max(0.1), 0.99 * g);
    ok_g && ok_r && ok_ref
}

fn near_closings(lam: f64) -> Vec<[f64; 3]> {
    gap_minima_f(form(), lam, 60, 0.3).into_iter().take(8).map(|m| m.k).collect()
}

fn gz1_modes(lam: f64) -> Vec<[f64; 3]> {
    let mut rng = Lcg(0x4836_2026);
    let mut modes: Vec<[f64; 3]> = (0..1000).map(|_| [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)]).collect();
    for (i, r) in [0.01, 0.003, 0.001].iter().enumerate() {
        for _ in 0..(if i < 2 { 67 } else { 66 }) { let d = rng.dir(); modes.push([r * d[0], r * d[1], r * d[2]]); }
    }
    let nc = near_closings(lam);
    for i in 0..200 {
        let c = nc[i % nc.len()];
        let d = rng.dir();
        let rr = 0.1 * rng.u().cbrt();
        modes.push(add(c, d, rr));
    }
    // HAND9_STAKE.md section 3: 200 modes on the spheres g_n / v_max, 3 g_n / v_max, 30 g_n / v_max about the balled nodes
    if kept() {
        modes.extend(sphere_modes(form(), lam));
    }
    modes
}

/// One mode of G-Z1, looked at closely: the jet, `S(h)` and the Richardson value at `h`, `h/2`, `h/4`, `2h`.
fn probe(lam: f64, n: usize, f: usize, x: usize) -> bool {
    let k = gz1_modes(lam)[n];
    let h = step_rule(torus_r(k));
    let r = jet_q2(lam, f, x, k, JetPlant { form: word() & 0xff, ..Default::default() });
    println!("mode {n} k ({:.6}, {:.6}, {:.6}) |k|_T {:.6} h {:.3e}; jet {:.15e}", k[0], k[1], k[2], torus_r(k), h, r);
    for s in [2.0, 1.0, 0.5, 0.25, 0.125] {
        let t = inst_t(lam, f, x, k, h * s, false);
        println!("  h x {s}: Richardson {:.15e}  rel {:.3e}", t, (t - r) / (1.0 + r.abs()));
    }
    true
}

fn gz1(lam: f64, onesided: bool, phi1: bool, coef: bool) -> bool {
    let modes = gz1_modes(lam);
    let pl = JetPlant { phi1_no_z2: phi1, form: word() & 0xff };
    // the groups: 1,000 uniform, the spheres 0.01, 0.003, 0.001, the 200 near the eight near-closings
    let group = |n: usize| if n < 1000 { 0 } else if n < 1067 { 1 } else if n < 1134 { 2 } else if n < 1200 { 3 } else if n < 1400 { 4 } else { 5 };
    let names = ["uniform", "|k| = 0.01", "|k| = 0.003", "|k| = 0.001", "near-closings", "the nodes' spheres"];
    // amendment 1: the bar on the mode's scale decides; the per-combination form is printed beside it
    let (mut worst, mut worst_c) = (0.0f64, 0.0f64);
    let mut worst_at = 0usize;
    let mut gw = [0.0f64; 6];
    let mut gover = [0usize; 6];
    let mut gc = [0.0f64; 6];
    let each = par(modes.len(), |n| {
        let k = modes[n];
        let h = step_at(k);
        let (mut emax, mut smax, mut cmax) = (0.0f64, 0.0f64, 0.0f64);
        for f in 0..4 {
            for x in 0..3 {
                // each combination as its term of S: T / 6
                let mut t = inst_t(lam, f, x, k, h, onesided) / 6.0;
                if coef && f == 0 && x == 0 { t *= 1.0 + 1e-6; }
                let r = jet_q2(lam, f, x, k, pl) / 6.0;
                emax = emax.max((t - r).abs());
                smax = smax.max(r.abs());
                cmax = cmax.max((t - r).abs() / (1.0 + r.abs()));
            }
        }
        (emax / (1.0 + smax), cmax)
    });
    for (n, &(e, ec)) in each.iter().enumerate() {
        let g = group(n);
        gc[g] = gc[g].max(ec);
        worst_c = worst_c.max(ec);
        gw[g] = gw[g].max(e);
        if e > 1e-7 { gover[g] += 1; }
        if e > worst { worst = e; worst_at = n; }
    }
    let ok = worst <= 1e-7;
    println!("G-Z1 lam {lam}{}{}{}: {} modes x 12 combinations; largest max_c |S_inst - S_jet| / (1 + max_c |S|) = {:.3e} (mode {}) against 1e-7: {}; per combination (beside) {:.3e}",
        if onesided { " [P-Z1: one-sided]" } else { "" }, if phi1 { " [P-Z1b: phi1 without z^2]" } else { "" }, if coef { " [P-Z1c: T[0][0] x (1 + 1e-6)]" } else { "" },
        modes.len(), worst, worst_at, if ok { "green" } else { "RED" }, worst_c);
    for g in 0..(if kept() { 6 } else { 5 }) {
        println!("  {}: on the mode's scale largest {:.3e}, modes above 1e-7: {}; per combination largest {:.3e}", names[g], gw[g], gover[g], gc[g]);
    }
    ok
}

fn dirs98() -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in -1i32..=1 { for b in -1i32..=1 { for c in -1i32..=1 {
        if (a, b, c) == (0, 0, 0) { continue; }
        let n = ((a * a + b * b + c * c) as f64).sqrt();
        v.push([a as f64 / n, b as f64 / n, c as f64 / n]);
    } } }
    let mut rng = Lcg(0x4836_2026 ^ 0x98);
    for _ in 0..72 { v.push(rng.dir()); }
    v
}

fn gz2(lam: f64, hball: bool, shift: bool) -> bool {
    // (i) the origin's form
    let dirs = dirs98();
    let (mut worst_fall, mut worst_ext) = (f64::INFINITY, 0.0f64);
    for n in &dirs {
        for (j, a) in pairs() {
            let fx = f_ja(j, a, *n);
            let x = |r: f64| { let h = if hball { r / 2.0 } else { step_rule(r) }; r * r * r * s_ja(lam, j, a, [r * n[0], r * n[1], r * n[2]], h) };
            let (x1, x2, x3) = (x(0.01), x(0.005), x(0.0025));
            let (d1, d2, d3) = ((x1 - fx).abs(), (x2 - fx).abs(), (x3 - fx).abs());
            worst_fall = worst_fall.min(d1 / d2).min(d2 / d3);
            worst_ext = worst_ext.max(((4.0 * x3 - x2) / 3.0 - fx).abs());
        }
    }
    let ok1 = worst_fall >= 3.0 && worst_ext <= 1e-6;
    println!("G-Z2 (i) lam {lam}{}: 98 directions x 6 pairs; smallest fall at a halving {:.3} (>= 3); largest |extrapolated - f| {:.3e} (<= 1e-6): {}",
        if hball { " [P-Z2a: h = r/2]" } else { "" }, worst_fall, worst_ext, if ok1 { "green" } else { "RED" });
    // (ii) the inner limit
    let mut rng = Lcg(0x4836_2026 ^ 0x96);
    let us: Vec<[f64; 3]> = [0.3, 0.8, 1.2, 3.0].iter().flat_map(|&m| (0..24).map(|_| { let d = rng.dir(); [m * d[0], m * d[1], m * d[2]] }).collect::<Vec<_>>()).collect();
    let mut worst2 = 0.0f64;
    let mut dev = [Vec::new(), Vec::new()];
    for (iq, &q) in [1e-3, 5e-4].iter().enumerate() {
        for u in &us {
            let k = [q * u[0], q * u[1], q * u[2]];
            for (j, a) in pairs() {
                let qa = { let mut v = [0.0; 3]; v[a] = q; v };
                let qj = { let mut v = [0.0; 3]; v[j] = q; v };
                let neg = |v: [f64; 3]| [-v[0], -v[1], -v[2]];
                let ie = 0.5 * (pt(lam, 0, qa, k, 0) + pt(lam, 0, neg(qa), k, 0));
                let e_val = -q * (ie - pt(lam, 0, [0.0; 3], k, 0)) / 6.0;
                let ib = 0.5 * (pt(lam, a + 1, qj, k, 0) + pt(lam, a + 1, neg(qj), k, 0));
                let k0 = if shift { add(k, qj, 0.5) } else { k };
                let b_val = q * (ib - pt(lam, a + 1, [0.0; 3], k0, 0)) / 6.0;
                dev[iq].extend([e_val - phi_e(a, *u), b_val - phi_b(j, a, *u)]);
                worst2 = worst2.max((e_val - phi_e(a, *u)).abs() / (2.0 * q * q)).max((b_val - phi_b(j, a, *u)).abs() / (2.0 * q * q));
            }
        }
    }
    if kept() {
        // HAND9_AMEND3: the limit itself, by clause (i)'s form; the size against 2 q^2 is beside
        let big = |v: &Vec<f64>| v.iter().fold(0.0f64, |m, x| m.max(x.abs()));
        let fall = big(&dev[0]) / big(&dev[1]);
        let lim = dev[0].iter().zip(&dev[1]).fold(0.0f64, |m, (x, y)| m.max(((4.0 * y - x) / 3.0).abs()));
        let ok2 = fall >= 3.0 && lim <= 1e-6;
        println!("G-Z2 (ii) lam {lam}{}: q = 1e-3, 5e-4, 96 points u x 6 pairs; the largest |q (I_even - I_0) / 6 - Phi| falls by {:.3} (>= 3); extrapolated in q^2, the largest {:.3e} (<= 1e-6): {}; beside, over 2 q^2 {:.3}",
            if shift { " [P-Z2d: the link's q = 0 term at k + q e_j / 2]" } else { "" }, fall, lim, if ok2 { "green" } else { "RED" }, worst2);
        return ok1 && ok2;
    }
    let ok2 = worst2 <= 1.0;
    println!("G-Z2 (ii) lam {lam}{}: q = 1e-3, 5e-4, 96 points u x 6 pairs; largest |q (I_even - I_0) / 6 - Phi| / (2 q^2) = {:.3e} (<= 1): {}",
        if shift { " [P-Z2d: the link's q = 0 term at k + q e_j / 2]" } else { "" }, worst2, if ok2 { "green" } else { "RED" });
    ok1 && ok2
}

fn gz2iv(plant_co: bool) -> bool {
    let c_o = if plant_co { 1.0 / (40.0 * PI * PI) } else { -1.0 / (40.0 * PI * PI) };
    let c_l = 1.0 / (30.0 * PI * PI);
    let vals: Vec<(f64, f64)> = [24.0, 48.0, 96.0].iter().map(|&u| cone_constants(u, 48)).collect();
    for (i, u) in [24, 48, 96].iter().enumerate() { println!("  U = {u}: (2 pi)^-3 int (Phi_E - Phi_B) = {:.10}, (2 pi)^-3 int Phi_long = {:.10}", vals[i].0, vals[i].1); }
    let r_o = (vals[1].0 - vals[0].0) / (vals[2].0 - vals[1].0);
    let ext_o = (4.0 * vals[2].0 - vals[1].0) / 3.0;
    let ext_l = (4.0 * vals[2].1 - vals[1].1) / 3.0;
    let (d_o, d_l) = ((ext_o - c_o).abs(), (ext_l - c_l).abs());
    let ok = d_o <= 1e-9 && d_l <= 1e-9;
    println!("G-Z2 (iv){}: the steps fall by {:.3}; extrapolated in U^-2 {:.12} against C_O {:.12} (|d| {:.3e}), {:.12} against C_long {:.12} (|d| {:.3e}), bars 1e-9: {}",
        if plant_co { " [P-Z2c: C_O = +1/(40 pi^2)]" } else { "" }, r_o, ext_o, c_o, d_o, ext_l, c_l, d_l, if ok { "green" } else { "RED" });
    ok
}

fn read_node_table() -> Vec<([f64; 3], f64)> {
    let t = std::fs::read_to_string("conformance/unify/hand1_runs/logs_from_nodes.txt").expect("node table (run from the repository root)");
    let mut out = Vec::new();
    for l in t.lines() {
        let l = l.trim();
        if !l.starts_with("node (") { continue; }
        let a = l.find('(').unwrap();
        let b = l.find(')').unwrap();
        let k: Vec<f64> = l[a + 1..b].split(',').map(|x| x.trim().parse::<f64>().unwrap() * PI).collect();
        let e: f64 = l.split("E part").nth(1).unwrap().split_whitespace().next().unwrap().parse().unwrap();
        let bb: f64 = l.split("B part").nth(1).unwrap().split_whitespace().next().unwrap().parse().unwrap();
        // the table prints the place to four decimals of pi: take the exact node of hand5::nodes() it names
        let exact = holon_unify::hand5::nodes().into_iter().map(|x| x.0)
            .find(|x| (0..3).all(|d| (wrap(x[d] - k[d])).abs() < 1e-3)).expect("a node of the table not in hand5::nodes()");
        out.push((exact, (e - bb) / (12.0 * PI * PI)));
    }
    out
}

/// `(2 pi)^-3 |det V|^-1 rho^3 int dOmega S_{j,a}(k_n + V^-1 rho n)` on a product rule (`nc` Gauss-Legendre in cos theta, `np` in phi).
fn ellipsoid_mean(lam: f64, k: [f64; 3], v: Option<([[f64; 3]; 3], f64)>, rho: f64, j: usize, a: usize, nc: usize, np: usize, nf2: f64) -> f64 {
    let (cn, cw) = gauss_legendre(nc, -1.0, 1.0);
    let h = rho / 1024.0;
    let mut acc = 0.0;
    for t in 0..nc {
        let s = (1.0 - cn[t] * cn[t]).sqrt();
        for u in 0..np {
            let ph = 2.0 * PI * u as f64 / np as f64;
            let nn = [s * ph.cos(), s * ph.sin(), cn[t]];
            let dk = match v { Some((m, _)) => solve3(m, [rho * nn[0], rho * nn[1], rho * nn[2]]), None => [rho * nn[0], rho * nn[1], rho * nn[2]] };
            let kk = add(k, dk, 1.0);
            let sv = -inst_t(lam, 0, a, kk, h, false) / nf2 - inst_t(lam, a + 1, j, kk, h, false) / nf2;
            acc += cw[t] * (2.0 * PI / np as f64) * sv;
        }
    }
    let det = v.map(|x| x.1).unwrap_or(1.0);
    acc * rho * rho * rho / det / (2.0 * PI).powi(3)
}

/// G-Z4 node by node: the velocity matrix's |det| against the table's, and the mean at two angular orders.
fn gz4diag() -> bool {
    let t = std::fs::read_to_string("conformance/unify/hand1_runs/logs_from_nodes.txt").unwrap();
    let dets: Vec<f64> = t.lines().filter(|l| l.trim().starts_with("node (")).map(|l| l.split("|det V| =").nth(1).unwrap().split_whitespace().next().unwrap().parse().unwrap()).collect();
    for (i, (k, w)) in read_node_table().iter().enumerate() {
        let v = node_velocity(*k);
        let mut av = [0.0f64; 2];
        for (o, (nc, np)) in [(16usize, 32usize), (32, 64)].iter().enumerate() {
            for (j, a) in pairs() {
                let m1 = ellipsoid_mean(0.0, *k, Some(v), 1e-3, j, a, *nc, *np, 6.0);
                let m2 = ellipsoid_mean(0.0, *k, Some(v), 5e-4, j, a, *nc, *np, 6.0);
                av[o] += (4.0 * m2 - m1) / 3.0 / 6.0;
            }
        }
        println!("node {i:2} ({:+.4}, {:+.4}, {:+.4}) pi  |det V| {:.6} (table {:.6})  mean 16x32 {:+.6e}  32x64 {:+.6e}  table {:+.6e}  x 12 pi^2: {:+.4} {:+.4}",
            k[0] / PI, k[1] / PI, k[2] / PI, v.1, dets[i], av[0], av[1], w, av[1] * 12.0 * PI * PI, w * 12.0 * PI * PI);
    }
    true
}

fn nodeprobe(i: usize) -> bool {
    let (k, w) = read_node_table()[i];
    let v = node_velocity(k);
    let (v0, s0) = holon_unify::lorentz3::vs_of(holon_unify::lorentz3::walk_matrix(&holon_unify::lorentz3::beat_list(), k));
    let (v1, s1) = holon_unify::hand6_jet::vs_of(holon_unify::hand6_jet::walk_matrix(&holon_unify::lorentz3::beat_list(), k));
    println!("node {i}: lorentz3 v {:?} s {s0}; hand6_jet v {:?} s {s1}; |det V| {:.6}", v0, v1, v.1);
    for rho in [4e-3, 2e-3, 1e-3, 5e-4, 2.5e-4, 1.25e-4] {
        let mut av = 0.0;
        for (j, a) in pairs() { av += ellipsoid_mean(0.0, k, Some(v), rho, j, a, 16, 32, 6.0) / 6.0; }
        println!("  rho {rho:.3e}: mean {:+.9e}  table {:+.9e}", av, w);
    }
    true
}

/// HAND8_AMEND1 section 4, the check line at the seven corners {0, pi}^3 off the origin: on each pair the node mean
/// (2 pi)^-3 rho^3 int dOmega S_{j,a}(k_c + rho n) at rho = 1e-2 and 1e-3 (G-Z8 (ii)'s procedure, 16 x 32 nodes, step rho / 1024), its fall,
/// the value extrapolated in rho^2; the corner's pair average against ConeCount's weight (G-C0 at lam = 0, within 3e-6); RUNS fires
/// when every fall is below 2 and, on every pair, the summed mean L_c has |L_c| ln(0.9 / 1.8e-4) > b / 3.
fn corners(lam: f64, nc: usize) -> bool {
    let np = 2 * nc;
    println!("(angular rule {nc} x {np})");
    let table = read_node_table();
    let cs: Vec<[f64; 3]> = vec![[PI, 0.0, 0.0], [0.0, PI, 0.0], [0.0, 0.0, PI], [PI, PI, 0.0], [PI, 0.0, PI], [0.0, PI, PI], [PI, PI, PI]];
    let (r1, r2) = (1e-2f64, 1e-3f64);
    let mut lc = [0.0f64; 6];
    let mut worst_fall = 0.0f64;
    let mut min_fall = f64::INFINITY;
    let mut worst_w = 0.0f64;
    for k in &cs {
        let w = table.iter().find(|(x, _)| (0..3).all(|d| (wrap(x[d] - k[d])).abs() < 1e-9)).map(|x| x.1).expect("corner in the table");
        let mut avg = 0.0;
        let mut falls = Vec::new();
        for (p, (j, a)) in pairs().into_iter().enumerate() {
            let m1 = ellipsoid_mean(lam, *k, None, r1, j, a, nc, np, 6.0);
            let m2 = ellipsoid_mean(lam, *k, None, r2, j, a, nc, np, 6.0);
            let ex = (r1 * r1 * m2 - r2 * r2 * m1) / (r1 * r1 - r2 * r2);
            let fall = (m1 / m2).abs();
            falls.push(fall);
            worst_fall = worst_fall.max(fall);
            min_fall = min_fall.min(fall);
            lc[p] += ex;
            avg += ex / 6.0;
        }
        worst_w = worst_w.max((avg - w).abs());
        println!("  corner ({:.0}, {:.0}, {:.0}) pi: pair-average mean {:+.9e} (12 pi^2 x: {:+.5}); ConeCount weight {:+.9e}; falls {:.3} to {:.3}",
            k[0] / PI, k[1] / PI, k[2] / PI, avg, avg * 12.0 * PI * PI, w, falls.iter().cloned().fold(f64::INFINITY, f64::min), falls.iter().cloned().fold(0.0, f64::max));
    }
    let logf = (0.9f64 / 1.8e-4).ln();
    let b = 2e-5;
    let all_massless = worst_fall < 2.0;
    let sum_fires = lc.iter().all(|x| x.abs() * logf > b / 3.0);
    let runs = all_massless && sum_fires;
    println!("check line lam {lam}{}: falls {:.3} to {:.3} (RUNS needs every fall below 2); summed means L_c on the six pairs {:?} (forecast -0.030022), |L_c| ln(0.9 / 1.8e-4) against b / 3: RUNS {}",
        tag(), min_fall, worst_fall, lc.iter().map(|x| (x * 1e6).round() / 1e6).collect::<Vec<_>>(), if runs { "FIRES" } else { "does not fire" });
    println!("  G-C0 clause: largest |corner mean - ConeCount weight| {:.3e} against 3e-6: {}", worst_w, if worst_w <= 3e-6 { "green" } else { "RED" });
    if lam == 0.0 { worst_w <= 3e-6 } else { runs }
}

fn gz4(plant_nf: bool) -> bool {
    let nf2 = if plant_nf { 3.0 } else { 6.0 };
    let table = read_node_table();
    let mut sums = vec![0.0f64; 6];
    let mut worst = 0.0f64;
    let each = par(table.len(), |i| {
        let (k, v) = (table[i].0, node_velocity(table[i].0));
        pairs().into_iter().map(|(j, a)| {
            let m1 = ellipsoid_mean(0.0, k, Some(v), 1e-3, j, a, 16, 32, nf2);
            let m2 = ellipsoid_mean(0.0, k, Some(v), 5e-4, j, a, 16, 32, nf2);
            (4.0 * m2 - m1) / 3.0
        }).collect::<Vec<f64>>()
    });
    for ((_, w), ex6) in table.iter().zip(&each) {
        let mut avg = 0.0;
        for (p, &ex) in ex6.iter().enumerate() {
            sums[p] += ex;
            avg += ex / 6.0;
        }
        worst = worst.max((avg - w).abs());
    }
    let worst_sum = sums.iter().map(|s| (s - (-1.845477)).abs()).fold(0.0, f64::max);
    let ok = worst <= 3e-6 && worst_sum <= 1e-5;
    println!("G-Z4{}: {} nodes; largest |node mean - (E - B) / (12 pi^2)| {:.3e} (<= 3e-6); the sum over the nodes on each pair {:?}, largest |sum + 1.845477| {:.3e} (<= 1e-5): {}",
        if plant_nf { " [P-Z4: N_f in place of 2 N_f]" } else { "" }, table.len(), worst, sums.iter().map(|s| (s * 1e6).round() / 1e6).collect::<Vec<_>>(), worst_sum, if ok { "green" } else { "RED" });
    ok
}

/// G-Z8 (ii) on the kept forms (HAND9_STAKE.md section 3): a node with `g_n < 0.1` at the table's strength is read at
/// `g_n / (10 v_max)` and `g_n / (100 v_max)`, every other at `1e-2` and `1e-3`.
fn gz8ii_kept(lam: f64, table: f64) -> bool {
    let nd = node_table(form(), table);
    let falls = par(nd.len(), |i| {
        let n = nd[i];
        let (r1, r2) = if n.g < 0.1 { (n.g / (10.0 * n.v), n.g / (100.0 * n.v)) } else { (1e-2, 1e-3) };
        pairs().into_iter().map(|(j, a)| (ellipsoid_mean(lam, n.c, None, r1, j, a, 16, 32, 6.0) / ellipsoid_mean(lam, n.c, None, r2, j, a, 16, 32, 6.0)).abs()).fold(f64::INFINITY, f64::min)
    });
    let (i, w) = falls.iter().enumerate().fold((0, f64::INFINITY), |m, (i, &x)| if x < m.1 { (i, x) } else { m });
    let ok = falls.iter().all(|&x| x >= 500.0);
    println!("G-Z8 (ii) lam {lam}, radii of the table at lam {table}: 35 nodes x 6 pairs, {} at g_n / (10 v) and g_n / (100 v); smallest fall {:.3} at ({:.3}, {:.3}, {:.3}) pi (>= 500): {}",
        nd.iter().filter(|n| n.g < 0.1).count(), w, nd[i].c[0] / PI, nd[i].c[1] / PI, nd[i].c[2] / PI, if ok { "green" } else { "RED" });
    ok
}

/// G-Z8 (i) on a layout (HAND9_AMEND3): every evaluated point with `|k|_T >= 0.1`, the steps' points each in its own region: a
/// balled node's core `r_n < R_n / 2` with that node's `g_n`, else `g_f`. `drop` leaves the node (pi, pi, pi) out of the cores.
fn gz8box(lam: f64, g_f: f64, orders: &[usize], halved: Option<usize>, drop: bool) -> bool {
    let cells = LAY.get().expect("--layout");
    let nd: Vec<Node> = balled(lam).into_iter().filter(|n| !(drop && n.c.iter().all(|x| (x.abs() - PI).abs() < 1e-9))).collect();
    // the least half-gap in each region, the exterior last, and the points read
    let look = |k: [f64; 3], h: f64, quarter: bool, lo: &mut Vec<f64>, cnt: &mut u64| {
        let mut one = |p: [f64; 3]| {
            if torus_r(p) < 0.1 { return; }
            let r = nd.iter().position(|n| torus_r([p[0] - n.c[0], p[1] - n.c[1], p[2] - n.c[2]]) < n.big_r / 2.0).unwrap_or(nd.len());
            lo[r] = lo[r].min(half_gap_f(form(), lam, p));
            *cnt += 1;
        };
        one(k);
        let steps = [h, -h, 0.5 * h, -0.5 * h, 0.25 * h, -0.25 * h];
        for x in 0..3 { for &s in &steps[..if quarter { 6 } else { 4 }] { let mut p = k; p[x] += s; one(p); } }
    };
    let rules: Vec<(Vec<f64>, Vec<f64>)> = orders.iter().map(|&n| gauss_legendre(n, -1.0, 1.0)).collect();
    // the ball's shells at the main orders and at the 3/4 ones: (r, cosines, azimuths, the halved line's steps too)
    let mut rad: Vec<(f64, Vec<f64>, usize, bool)> = Vec::new();
    for (n, np, quarter) in [(48, 96, halved.is_some()), (36, 72, false)] {
        let cn = gauss_legendre(n, -1.0, 1.0).0;
        for (a, b) in [(0.0, 0.3), (0.3, 0.9)] { for r in gauss_legendre(n, a, b).0 { rad.push((r, cn.clone(), np, quarter)); } }
    }
    let each = par(cells.len() + rad.len(), |u| {
        let (mut lo, mut cnt) = (vec![f64::INFINITY; nd.len() + 1], 0u64);
        if u < cells.len() {
            let (c, s) = cells[u];
            let smin = s[0].min(s[1]).min(s[2]);
            for (x, _) in &rules { let quarter = halved == Some(x.len()); for &a in x { for &b in x { for &d in x {
                let k = [wrap(c[0] + 0.5 * s[0] * a), wrap(c[1] + 0.5 * s[1] * b), wrap(c[2] + 0.5 * s[2] * d)];
                look(k, step_rule(torus_r(k)).min(smin / 64.0), quarter, &mut lo, &mut cnt);
            } } } }
        } else {
            let (r, cn, np, quarter) = &rad[u - cells.len()];
            for &c in cn { let s = (1.0 - c * c).sqrt(); for v in 0..*np { let p = 2.0 * PI * v as f64 / *np as f64; look([r * s * p.cos(), r * s * p.sin(), r * c], step_rule(*r), *quarter, &mut lo, &mut cnt); } }
        }
        (lo, cnt)
    });
    let mut lo = vec![f64::INFINITY; nd.len() + 1];
    let mut cnt = 0;
    for (l, c) in &each { cnt += c; for i in 0..lo.len() { lo[i] = lo[i].min(l[i]); } }
    let bar = |i: usize| if i < nd.len() { nd[i].g } else { g_f };
    let worst = (0..lo.len()).map(|i| lo[i] / bar(i)).fold(f64::INFINITY, f64::min);
    let ok = worst >= 0.99;
    println!("G-Z8 (i) lam {lam}{}: {} boxes at orders {:?}{}, the origin's two balls, every step's points: {cnt} points with |k|_T >= 0.1 in {} cores and the exterior; the exterior's least half-gap {:.5} against 0.99 x {g_f} (denominators at most {:.4}); the least half-gap over its region's g {:.5} (>= 0.99): {}",
        if drop { " [P-Z0: (pi, pi, pi) left out of the cores]" } else { "" }, cells.len(), orders, halved.map_or(String::new(), |n| format!(" (order {n} and the main ball with the halved steps)")), nd.len(), lo[nd.len()], 1.0 / (2.0 * (0.99 * g_f).sin()), worst, if ok { "green" } else { "RED" });
    ok
}

fn gz8ii(lam: f64) -> bool {
    let nodes = holon_unify::hand5::nodes();
    let mut ok = true;
    let mut worst_fall = f64::INFINITY;
    for (k, _) in nodes.iter().skip(1) {
        for (j, a) in pairs() {
            let m1 = ellipsoid_mean(lam, *k, None, 1e-2, j, a, 16, 32, 6.0);
            let m2 = ellipsoid_mean(lam, *k, None, 1e-3, j, a, 16, 32, 6.0);
            let small = m1.abs() < 1e-12 && m2.abs() < 1e-12;
            let fall = m1.abs() / m2.abs();
            if !small { worst_fall = worst_fall.min(fall); if fall < 500.0 { ok = false; } }
        }
    }
    println!("G-Z8 (ii) lam {lam}: 35 nodes x 6 pairs; smallest fall of the mean from rho = 1e-2 to 1e-3 {:.3} (>= 500, or both below 1e-12): {}",
        worst_fall, if ok { "green" } else { "RED" });
    ok
}

fn gz8i(lam: f64, gbar: f64, ns: &[usize]) -> bool {
    let rc = (2.0 * gbar / 3.0).max(0.1);
    let mut gmin = f64::INFINITY;
    let mut cnt = 0u64;
    let mut check = |k: [f64; 3], h: f64| {
        if torus_r(k) < rc { return; }
        gmin = gmin.min(half_gap_f(form(), lam, k));
        cnt += 1;
        for x in 0..3 {
            for s in [h, -h, 0.5 * h, -0.5 * h, 0.25 * h, -0.25 * h] { let mut kk = k; kk[x] += s; gmin = gmin.min(half_gap_f(form(), lam, kk)); cnt += 1; }
        }
    };
    for &n in ns {
        let hh = 2.0 * PI / n as f64;
        for i in 0..n { for j in 0..n { for l in 0..n {
            let k = [-PI + (i as f64 + 0.5) * hh, -PI + (j as f64 + 0.5) * hh, -PI + (l as f64 + 0.5) * hh];
            check(k, step_rule(torus_r(k)));
        } } }
    }
    // the ball's points with r >= r_c (48 + 48 radial nodes, 48 x 96 angles)
    let (a, aw) = gauss_legendre(48, 0.0, 0.3);
    let (b, _) = gauss_legendre(48, 0.3, 0.9);
    let _ = aw;
    let (cn, _) = gauss_legendre(48, -1.0, 1.0);
    for &r in a.iter().chain(b.iter()) {
        if r < rc { continue; }
        for &c in &cn { let s = (1.0 - c * c).sqrt(); for u in 0..96 { let p = 2.0 * PI * u as f64 / 96.0; check([r * s * p.cos(), r * s * p.sin(), r * c], step_rule(r)); } }
    }
    let ok = gmin >= 0.99 * gbar;
    println!("G-Z8 (i) lam {lam}: {cnt} points with |k|_T >= r_c = {:.4} (grids {:?}, the ball, every step's points); smallest half-gap {:.5} against 0.99 g = {:.5}: {}",
        rc, ns, gmin, 0.99 * gbar, if ok { "green" } else { "RED" });
    ok
}

/// The jet module's `f64` instance against `hand5::pol_integrand_f` (every branch), and the instrument's point against both.
fn jet_check(lam: f64) -> bool {
    use holon_unify::hand5::{pol_integrand_f, Carrier, Plant5};
    use holon_unify::lorentz3::FieldL;
    let c = Carrier::new(lam, Plant5::default(), false, false);
    let mut rng = Lcg(0x4836_2026 ^ 0x1e7);
    let (mut w_ref, mut w_pt) = (0.0f64, 0.0f64);
    for i in 0..400 {
        let k = if i < 300 { [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)] } else { let d = rng.dir(); let r = 0.001 + 0.3 * rng.u(); [r * d[0], r * d[1], r * d[2]] };
        let qs = [0.0, 1e-3, 0.05, 0.4];
        for f in 0..4 {
            for x in 0..3 {
                let mut q = [0.0; 3];
                q[x] = qs[(i + x) % 4];
                let field = if f == 0 { FieldL::Phi } else { FieldL::A(f - 1) };
                let r = pol_integrand_f(&c, field, q, k);
                let g = holon_unify::hand6_jet::pol_integrand_f64(lam, f, q, k);
                let p = eval5(f as i32, 0, lam, q, k).unwrap();
                w_ref = w_ref.max((g[0] - r[0]).abs() / (1.0 + r[0].abs())).max((g[1] - r[1]).abs() / (1.0 + r[1].abs()));
                w_pt = w_pt.max((p[0] - r[0]).abs() / (1.0 + r[0].abs()));
            }
        }
    }
    let ok = w_ref <= 1e-12 && w_pt <= 1e-12;
    println!("jet lam {lam}: 400 modes x 12 combinations x q in (0, 1e-3, 0.05, 0.4); the generic f64 instance against hand5::pol_integrand_f {:.3e}, the point against it {:.3e} (1e-12): {}",
        w_ref, w_pt, if ok { "green" } else { "RED" });
    ok
}

/// SPEC_HAND8_MASS G-M0 (i) (with amendment 1): the referee's point (holon_kernel_ref::hand5::pol_integrand5f) and masses
/// (holon_kernel_ref::mass8 on list 0 with loop1's sincos) at HAND-6's 1,400 G-Z1 modes and the twelve combinations, q = h e_x with
/// HAND-6's step rule, as lines of bits: word lam plants field x k[3] q[3] re im mk mq0 mq1 mb0 mb1 ou0 ou1 bk0 bk1 m2k
fn pins8(word: i32, lam: f64, plants: u32) -> bool {
    use holon_kernel_ref::hand5::{pol_integrand5f, FORM_PM0};
    use holon_kernel_ref::mass8::Mass8;
    let hops: Vec<(usize, f64)> = holon_kernel_ref::hand1::build_list(0).0.iter().map(|s| (s.axis, s.alpha)).collect();
    let m8 = Mass8 { form: word & 0xff, lam, plant_pm0: word & FORM_PM0 != 0, list: &hops, sincos: holon_kernel_ref::loop1::sincos };
    let pw2 = plants & 1 != 0;
    let hx = |x: f64| format!("{:016x}", x.to_bits());
    for k in gz1_modes(1.0) {
        let h = step_rule(torus_r(k));
        for f in 0..4usize {
            for x in 0..3usize {
                let mut q = [0.0; 3];
                q[x] = h;
                let r = pol_integrand5f(word, f, plants, lam, q, k);
                let a = if f == 0 { 0 } else { f - 1 };
                let qs = [q, [-q[0], -q[1], -q[2]]];
                let kq: Vec<[f64; 3]> = (0..2).map(|g| [k[0] + qs[g][0], k[1] + qs[g][1], k[2] + qs[g][2]]).collect();
                let mb: Vec<[f64; 3]> = (0..2).map(|g| [kq[g][0] + (-qs[g][0]), kq[g][1] + (-qs[g][1]), kq[g][2] + (-qs[g][2])]).collect();
                let mut v = vec![m8.m(k)];
                for g in 0..2 { v.push(m8.m(kq[g])); }
                for g in 0..2 { v.push(m8.m(mb[g])); }
                if f == 0 {
                    v.extend([0.0f64; 5]);
                } else {
                    let z = |x: f64| if pw2 { 0.0 } else { x };
                    for g in 0..2 { v.push(z(m8.m1(a, qs[g], k))); }
                    for g in 0..2 { let nq = [-qs[g][0], -qs[g][1], -qs[g][2]]; v.push(z(m8.m1(a, nq, kq[g]))); }
                    v.push(z(m8.m2(a, qs[0], k)));
                }
                println!("{word} {} {plants} {f} {x} {} {} {} {} {} {} {} {} {}", hx(lam), hx(k[0]), hx(k[1]), hx(k[2]), hx(q[0]), hx(q[1]), hx(q[2]), hx(r[0]), hx(r[1]),
                    v.iter().map(|&y| hx(y)).collect::<Vec<_>>().join(" "));
            }
        }
    }
    true
}

fn main() {
    let mut a: Vec<String> = std::env::args().skip(1).collect();
    if let Some(i) = a.iter().position(|x| x == "--form") {
        WORD.store(a[i + 1].parse().unwrap(), Ordering::Relaxed);
        a.drain(i..i + 2);
    }
    if let Some(i) = a.iter().position(|x| x == "--layout") {
        LAY.set(read_layout(&std::fs::read_to_string(&a[i + 1]).expect("the layout")).0).unwrap();
        a.drain(i..i + 2);
    }
    if word() != 0 { println!("(form word {})", word()); }
    let has = |s: &str| a.iter().any(|x| x == s);
    let ok = match a[0].as_str() {
        "gz0" => gz0(a[1].parse().unwrap()),
        "gz1" => gz1(a[1].parse().unwrap(), has("--plant-onesided"), has("--plant-phi1"), has("--plant-coef")),
        "gz2" => gz2(a[1].parse().unwrap(), has("--plant-hball"), has("--plant-shift")),
        "gz2iv" => gz2iv(has("--plant-co")),
        "gz4" => gz4(has("--plant-nf")),
        "gz8ii" if kept() => { let lam: f64 = a[1].parse().unwrap(); gz8ii_kept(lam, a.get(2).map(|x| x.parse().unwrap()).unwrap_or(lam)) }
        "gz8ii" => gz8ii(a[1].parse().unwrap()),
        "gz8box" => {
            let at = a.iter().position(|x| x == "--halved");
            let o: Vec<usize> = a.iter().enumerate().skip(3).filter(|(i, _)| at != Some(i - 1)).filter_map(|(_, x)| x.parse().ok()).collect();
            gz8box(a[1].parse().unwrap(), a[2].parse().unwrap(), &o, at.map(|i| a[i + 1].parse().unwrap()), has("--drop"))
        }
        "gz8i" => { let ns: Vec<usize> = a[3..].iter().map(|x| x.parse().unwrap()).collect(); gz8i(a[1].parse().unwrap(), a[2].parse().unwrap(), &ns) }
        "gz4diag" => gz4diag(),
        "corners" => corners(a[1].parse().unwrap(), a.get(2).map(|x| x.parse().unwrap()).unwrap_or(16)),
        "cornerprobe" => {
            let lam: f64 = a[1].parse().unwrap();
            let k = [a[2].parse::<f64>().unwrap() * PI, a[3].parse::<f64>().unwrap() * PI, a[4].parse::<f64>().unwrap() * PI];
            for rho in [1e-2, 5e-3, 2.5e-3, 1e-3, 5e-4, 2.5e-4, 1e-4] {
                let mut avg = [0.0; 3];
                for (o, (nc, np)) in [(16usize, 32usize), (32, 64), (64, 128)].iter().enumerate() {
                    for (j, x) in pairs() { avg[o] += ellipsoid_mean(lam, k, None, rho, j, x, *nc, *np, 6.0) / 6.0; }
                }
                println!("  rho {rho:.1e}: sphere pair-average mean at 16x32 {:+.9e}, 32x64 {:+.9e}, 64x128 {:+.9e}", avg[0], avg[1], avg[2]);
            }
            true
        }
        "nodeprobe" => nodeprobe(a[1].parse().unwrap()),
        "pins8" => pins8(a[1].parse().unwrap(), a[2].parse().unwrap(), a.get(3).map(|x| x.parse().unwrap()).unwrap_or(0)),
        "jet" => jet_check(a[1].parse().unwrap()),
        "probe" => probe(a[1].parse().unwrap(), a[2].parse().unwrap(), a[3].parse().unwrap(), a[4].parse().unwrap()),
        "gap" => { let lam: f64 = a[1].parse().unwrap(); let m = gap_minima(lam, 60, 0.3); println!("smallest half-gap off the origin at lam {lam}: {:.3e} at {:?}", m[0].gap, m[0].k); m[0].gap >= 0.05 }
        _ => { eprintln!("unknown subcommand"); std::process::exit(2) }
    };
    std::process::exit(if ok { 0 } else { 1 });
}

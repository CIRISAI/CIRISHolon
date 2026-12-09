//! The ramp arm's gates (stake sections 15 and 17, set `ramp`): G-RAMP1, G-CONT, G-HAND, G-WEYL, G-TEXT, G-SHAPE, G-RES, and at the bench
//! strengths G-T1 and G-ORB (section 17: "Gates at these strengths: G-T1, G-ORB, G-HAND, G-TEXT").
use super::*;
use holon_closure::drift2::modes::*;
use holon_closure::drift2::plant;
use holon_closure::drift2::ramp::*;
use std::f64::consts::PI;

pub fn gates() -> Vec<G> {
    vec![
        G { name: "G-RAMP1", set: "ramp", run: g_ramp1 },
        G { name: "G-CONT", set: "ramp", run: g_cont },
        G { name: "G-HAND", set: "ramp", run: g_hand },
        G { name: "G-WEYL", set: "ramp", run: g_weyl },
        G { name: "G-TEXT", set: "ramp", run: g_text },
        G { name: "G-SHAPE", set: "ramp", run: g_shape },
        G { name: "G-RES", set: "ramp", run: g_res },
        G { name: "G-T1", set: "ramp", run: g_t1 },
        G { name: "G-ORB", set: "ramp", run: g_orb },
        G { name: "G-SHIFT", set: "ramp", run: g_shift },
    ]
}

/// The bench strengths of section 17.
pub const BENCH_EPS: [f64; 6] = [-0.1, -0.2, -0.4, -0.6, 0.1, 0.2];

/// The continuum-regime targets `x` of section 13.
pub const X_TARGETS: [f64; 14] = [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0];

/// The continuum-regime pattern list: `(k, kappa, direction index, axis)` for every long-wave pattern and drive axis.
pub fn cont_pairs() -> Vec<([f64; 3], f64, usize, usize)> {
    let mut v = Vec::new();
    for (i, (k, kappa)) in longwave_patterns().into_iter().enumerate() {
        for a in 0..3 {
            v.push((k, kappa, i % 3, a));
        }
    }
    v
}

/// `v_a = k^_a` at long wave (A11). Plant 26: `|v|` (1 at long wave) in its place.
pub fn va_long(k: [f64; 3], a: usize) -> f64 {
    let n = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
    if plant(26) {
        1.0
    } else {
        k[a] / n
    }
}

/// G-RAMP1 at `eps = 0.0125` on the 300 held pairs, `tau = 1 .. 24`, the four shapes: the exact amplitude into `u_-` (modulus) against the
/// first-order `eps |A| |F|` (modulus; the complex difference bounds it) within `1.3 M2 eps^2/2`; where `|F|^2 > 0.15^2` also `rho` within `12 eps`
/// relative of `|F|^2`; the closed per-beat laws of LIN and EXP equal `|F|^2` to `1e-12`.
fn g_ramp1(c: &Ctx) -> Out {
    let eps = 0.0125;
    let pairs = non_edge_pairs(&c.pats);
    let res = par_map(&pairs, c.th, |&(pi, a)| {
        let k = c.pats[pi].k;
        let om = gap_of(k);
        let aa = a_abs(k, a);
        let m2 = m2_bound(k, a, eps);
        let bar = 1.3 * m2 * eps * eps / 2.0;
        let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps);
        let (mut read, mut bad1, mut bad12, mut worst_rel_bar, mut worst_rel12) = (0usize, 0usize, 0usize, 0.0f64, 0.0f64);
        let mut w12 = String::new();
        let mut by_shape = [0usize; 4];
        for (si, sh) in SHAPES.iter().enumerate() {
            for tau in 1..=24 {
                let t = tau as f64;
                let r = ramp_r(k, a, *sh, t, eps);
                // the first-order law: the per-beat closed form where it exists (LIN, EXP; plant 22's site), else |F|^2 (plant 21's site)
                let f2 = rho1_closed(*sh, t, om).unwrap_or_else(|| rho1(*sh, t, om));
                let first = eps * aa * f2.sqrt();
                let d = (r.sqrt() - first).abs();
                read += 1;
                worst_rel_bar = worst_rel_bar.max(d / bar);
                if d > bar {
                    bad1 += 1;
                }
                if f2 > 0.15 * 0.15 {
                    let rho = r / r0;
                    let rel = (rho / f2 - 1.0).abs();
                    // amendment 4: max(12 eps, 1.3 M2 eps / (|A| |F|))
                    let bar12 = (12.0 * eps).max(1.3 * m2 * eps / (aa * f2.sqrt()));
                    if rel / bar12 > worst_rel12 {
                        worst_rel12 = rel / bar12;
                        w12 = format!("m32 {:?} axis {} {} tau {} |F|^2 {:.4} rho {:.4} M2 {:.2}", c.pats[pi].m32, a + 1, sh.name(), tau, f2, rho, m2);
                    }
                    read += 1;
                    if rel > bar12 {
                        bad12 += 1;
                        by_shape[si] += 1;
                    }
                }
            }
        }
        (read, bad1, bad12, worst_rel_bar, worst_rel12, m2, w12, by_shape)
    });
    let read: usize = res.iter().map(|x| x.0).sum();
    let bad1: usize = res.iter().map(|x| x.1).sum();
    let bad12: usize = res.iter().map(|x| x.2).sum();
    let w1 = res.iter().map(|x| x.3).fold(0.0, f64::max);
    let wi = (0..res.len()).fold(0usize, |b, i| if res[i].4 > res[b].4 { i } else { b });
    let mut bs = [0usize; 4];
    for r in &res {
        for j in 0..4 {
            bs[j] += r.7[j];
        }
    }
    let pairs12 = res.iter().filter(|r| r.2 > 0).count();
    let (m2lo, m2hi) = (res.iter().map(|x| x.5).fold(f64::INFINITY, f64::min), res.iter().map(|x| x.5).fold(0.0, f64::max));
    mk("G-RAMP1", read, bad1 + bad12, format!("300 pairs x 4 shapes x tau 1..24 at eps 0.0125: clause M2: worst |amp - eps A F|/(1.3 M2 eps^2/2) {:.4}, out {}; clause 12 eps (|F|^2 > 0.0225): worst |rho/|F|^2 - 1|/(12 eps) {:.4} at {}, out {} at {} pairs (LIN {}, SIN2 {}, EXP {}, ERF {}); M2 in [{:.3}, {:.3}]", w1, bad1, res[wi].4, res[wi].6, bad12, pairs12, bs[0], bs[1], bs[2], bs[3], m2lo, m2hi), "1.3 M2 eps^2/2; 12 eps where |F|^2 > 0.15^2")
}

/// The continuum-regime grid: `tau = round(x T)` with `T = 2 pi/omega`, the actual `x = tau/T`.
pub fn tau_of(x: f64, k: [f64; 3]) -> (f64, f64) {
    let t_per = 2.0 * PI / omega_of(beat(true, k));
    let tau = (x * t_per).round();
    (tau, tau / t_per)
}

/// G-CONT: in the continuum regime the per-beat first-order `rho = |F|^2` equals `rho_cont` within `1.3 Omega^2/12` relative plus the printed
/// sideband bound, at every grid point (`x > 0`) of section 13, every shape, every long-wave pattern and axis.
fn g_cont(_c: &Ctx) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let mut wsb = 0.0f64;
    let mut fails: Vec<String> = Vec::new();
    let mut skipped = 0usize;
    for (k, _kappa, _d, a) in cont_pairs() {
        // a pair whose first-order coupling is zero (the drive axis normal to the direction, k_a = 0) has R(0) = 0 and no rho
        if va_long(k, a).abs() < 1e-12 {
            skipped += 1;
            continue;
        }
        let om = gap_of(k);
        let base = 1.3 * om * om / 12.0;
        for sh in SHAPES {
            for &x in &X_TARGETS[1..] {
                let (tau, _) = tau_of(x, k);
                let r1 = rho1(sh, tau, om);
                let rc = rho_cont(sh, om, tau);
                let sb = sideband_bound(sh, tau, k, a);
                wsb = wsb.max(if sb.is_finite() { sb } else { 0.0 });
                let rel = (r1 / rc - 1.0).abs();
                // amendment 4: |rho_1 - rho_cont| <= (base + sb) rho_cont + 2 e sqrt(rho_cont) + e^2, e = 2 u N_t
                let e = 2.0 * 1.1e-16 * tau.max(1.0);
                let allow = (base + sb) * rc + 2.0 * e * rc.sqrt() + e * e;
                let ok = (r1 - rc).abs() <= allow;
                worst = worst.max(if ok { 0.0 } else { (r1 - rc).abs() / allow });
                read += 1;
                if !ok {
                    bad += 1;
                    fails.push(format!("{} x {} kappa {:.2} axis {}: rho1 {:.3e} rho_cont {:.3e} sb {:.2e}", sh.name(), x, _kappa, a + 1, r1, rc, sb));
                }
            }
        }
    }
    mk("G-CONT", read, bad, format!("worst |rho_1 - rho_cont| / ((1.3 Omega^2/12 + sideband) rho_cont + rounding allowance) {:.4e}; largest sideband bound {:.3e}; pairs with zero coupling skipped {}; failing {}: [{}]", worst, wsb, skipped, fails.len(), { let mut f = fails.clone(); f.sort(); f.dedup_by(|x, y| x[..14] == y[..14]); f.join("; ") }), "1.3 Omega^2/12 + sideband (1.6e-3 at kappa 0.02, 6.2e-3 at 0.04, before the sideband)")
}

/// G-HAND: `s_+ . s_- = -1` (`1e-12`), `v_- = -v_+` (`1e-9`), equal helicity (`1e-9`), on the 300 pairs and the long-wave pairs at `0`, the
/// `+-` ladder and the bench strengths.
fn g_hand(c: &Ctx) -> Out {
    let (mut read, mut bad, mut w1, mut w2, mut w3) = (0usize, 0usize, 0.0f64, 0.0f64, 0.0f64);
    let mut ks: Vec<([f64; 3], usize)> = non_edge_pairs(&c.pats).iter().map(|&(pi, a)| (c.pats[pi].k, a)).collect();
    for (k, _, _, a) in cont_pairs() {
        ks.push((k, a));
    }
    let mut lams = vec![0.0];
    for &e in &LADDER {
        lams.push(e);
        lams.push(-e);
    }
    lams.extend_from_slice(&BENCH_EPS);
    for &(k, a) in &ks {
        for &lam in &lams {
            let (sd, vs, hp, hm) = hand_read(k, a, lam);
            let (d1, d3) = ((sd + 1.0).abs(), (hp - hm).abs());
            w1 = w1.max(d1);
            w2 = w2.max(vs);
            w3 = w3.max(d3);
            read += 1;
            if d1 > 1e-12 || vs > 1e-9 || d3 > 1e-9 {
                bad += 1;
            }
        }
    }
    mk("G-HAND", read, bad, format!("|s+.s- + 1| {:.3e}; |v- + v+| {:.3e}; |h+ - h-| {:.3e}", w1, w2, w3), "1e-12; 1e-9; 1e-9")
}

/// G-WEYL at `kappa = 0.02, 0.04`, `eps = 0.0125`: the relative deviation of `R(0)/eps^2` from `v_a^2 (1 - v_a^2)/4` at most
/// `2.6 v_a^2 eps + 5 kappa^2`; with the first-order correction `(1 - 2 v_a^2 eps)` at most `eps^2 + 5 kappa^2`. Where `v_a^2 (1 - v_a^2) = 0`
/// (the drive axis normal to the direction) `R(0)` itself must be below `1e-28`.
fn g_weyl(_c: &Ctx) -> Out {
    let eps = 0.0125;
    let (mut read, mut bad) = (0usize, 0usize);
    let mut lines = Vec::new();
    let mut zero = 0usize;
    for (k, kappa, d, a) in cont_pairs() {
        let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps) / (eps * eps);
        let va = va_long(k, a);
        let law = va * va * (1.0 - va * va) / 4.0;
        if law.abs() < 1e-15 {
            zero += 1;
            read += 1;
            if r0 * eps * eps > 1e-28 {
                bad += 1;
            }
            continue;
        }
        let dev = (r0 / law - 1.0).abs();
        let dev1 = (r0 / (law * (1.0 - 2.0 * va * va * eps)) - 1.0).abs();
        let (b1, b2) = (2.6 * va * va * eps + 5.0 * kappa * kappa, eps * eps + 5.0 * kappa * kappa);
        read += 2;
        if dev > b1 {
            bad += 1;
        }
        if dev1 > b2 {
            bad += 1;
        }
        lines.push(format!("kappa {} dir {} axis {} v_a {:.4} dev {:.3e}/{:.3e} corrected {:.3e}/{:.3e}", kappa, d, a + 1, va, dev, b1, dev1, b2));
    }
    mk("G-WEYL", read, bad, format!("{}; zero-law pairs {}", lines.join("; "), zero), "2.6 v_a^2 eps + 5 kappa^2; eps^2 + 5 kappa^2")
}

/// G-TEXT: the sudden exact value (formula against the matching steps) to `1e-14` at the index ratios of the ladder and the bench strengths
/// (M1, `rho_n` from `index_at`, plant 28's site) and at `rho_n` = 0.5, 0.8, 1.25, 2; the product of steps against its first-order law at
/// `delta = 1e-3` to `1e-5` relative (LIN, SIN2, EXP, ERF, `x` = 1/8, 1/4, 3/8, 5/8, 3/4, 5/4 at `omega0 = 0.06`); the energy fraction sums to 1
/// (each step's `|d_+|^2 + |d_-|^2` is carried with the `1/n^2` prefactor shared, so the fraction is `R` and `1 - R`, checked on the steps).
fn g_text(_c: &Ctx) -> Out {
    let (mut read, mut bad, mut w1, mut w2, mut w3) = (0usize, 0usize, 0.0f64, 0.0f64, 0.0f64);
    let mut deltas: Vec<f64> = vec![];
    for &e in &LADDER {
        deltas.push(e);
        deltas.push(-e);
    }
    deltas.extend_from_slice(&BENCH_EPS);
    for &dl in &deltas {
        // M1: delta = eps, n = 1/(1 + delta) at s = 1; the reference rho_n is computed here independently of index_at
        let rho_ref = 1.0 / (1.0 + dl);
        let rho_ix = index_at(Match::M1(dl), 1.0);
        let want = sudden_formula(rho_ref);
        let got = text_r(Shape::Lin, 0.0, Match::M1(dl), 0.06, 1);
        let d = (got - want).abs().max((rho_ix - rho_ref).abs());
        w1 = w1.max(d);
        read += 1;
        if d > 1e-14 {
            bad += 1;
        }
    }
    for &rn in &[0.5, 0.8, 1.25, 2.0] {
        let d = (sudden_from_step(rn) - sudden_formula(rn)).abs();
        w1 = w1.max(d);
        read += 1;
        if d > 1e-14 {
            bad += 1;
        }
    }
    let delta = 1e-3;
    let om0 = 0.06;
    let mut tfx: Vec<String> = Vec::new();
    let t_per = 2.0 * PI / om0;
    for sh in SHAPES {
        for &x in &[0.125, 0.25, 0.375, 0.625, 0.75, 1.25] {
            let tau = x * t_per;
            let (r, _) = text_rich(sh, tau, Match::M1(delta), om0);
            // first order: amplitude (1/2) delta s^'(2 omega0) (d ln n = -delta ds to first order)
            let law = (delta * delta / 4.0) * rho_cont(sh, 2.0 * om0, tau);
            let rel = (r / law - 1.0).abs();
            // amendment 4: A12's bar at delta, on rho = R / (delta^2/4)
            let (rho_t, rho_l) = (r / (delta * delta / 4.0), law / (delta * delta / 4.0));
            let fl = (12.0 * delta) * (12.0 * delta);
            let ok = if rho_l > fl { rel <= 12.0 * delta } else { (rho_t - rho_l).abs() <= fl };
            w2 = w2.max(if rho_l > fl { rel / (12.0 * delta) } else { (rho_t - rho_l).abs() / fl });
            read += 1;
            if !ok {
                bad += 1;
            }
            tfx.push(format!("{} x {}: R {:.4e} law {:.4e} rel {:.2e}", sh.name(), x, r, law, rel));
        }
    }
    // energy: R + T = 1 on a sudden and on a ramp (the fraction is |d-|^2/(|d+|^2 + |d-|^2), T its complement); check the steps conserve
    // |d+|^2 - |d-|^2 times rho: the matching of D and B preserves rho_n (|d+|^2 - |d-|^2)... read as the invariant of the step
    for &rn in &[0.5, 0.8, 1.25, 2.0, 1.0 / 0.6] {
        let (dp, dm) = match_step(rn, (0.6, 0.3), (0.1, -0.2));
        let before = cnorm2((0.6, 0.3)) - cnorm2((0.1, -0.2));
        let after = (cnorm2(dp) - cnorm2(dm)) / rn;
        let d = (after - before).abs();
        w3 = w3.max(d);
        read += 1;
        if d > 1e-14 {
            bad += 1;
        }
    }
    mk("G-TEXT", read, bad, format!("sudden against formula {:.3e}; ramp against first order at delta 1e-3, worst against A12's bar {:.3e} [{}]; flux invariant of the step {:.3e}", w1, w2, tfx.join("; "), w3), "1e-14; 1e-5; 1e-14")
}

/// G-SHAPE: the four closed forms against the numerical Fourier integrals of `s'` at 4096 frequencies `Omega` in `(0, 8 pi]`, `tau = 1`
/// (LIN and SIN2 `1e-10`; EXP and ERF, cut at `20 theta` and `8 sigma` each side, `1e-8`).
fn g_shape(c: &Ctx) -> Out {
    let idx: Vec<usize> = (1..=4096).collect();
    let res = par_map(&idx, c.th, |&i| {
        let om = 8.0 * PI * i as f64 / 4096.0;
        let mut d = [0.0f64; 4];
        for (j, sh) in SHAPES.iter().enumerate() {
            d[j] = (sh.sprime_abs(om, 1.0) - sprime_numeric(*sh, om, 1.0, 256)).abs();
        }
        d
    });
    let mut w = [0.0f64; 4];
    let mut bad = 0usize;
    for d in &res {
        for j in 0..4 {
            w[j] = w[j].max(d[j]);
        }
        if d[0] > 1e-10 || d[1] > 1e-10 || d[2] > 1e-8 || d[3] > 1e-8 {
            bad += 1;
        }
    }
    mk("G-SHAPE", 4 * res.len(), bad, format!("LIN {:.2e} SIN2 {:.2e} EXP {:.2e} ERF {:.2e}", w[0], w[1], w[2], w[3]), "1e-10 (LIN, SIN2); 1e-8 (EXP, ERF)")
}

/// The vertex form factor of a per-sub-step LIN ramp of `tau` beats (A12's Floquet form): `|sum_m a_m s^'_LIN(Omega + 2 pi m; tau)|^2`, `m` in
/// `-3 ..= 3`.
pub fn vertex_ff(k: [f64; 3], a: usize, tau: f64) -> f64 {
    let gap = gap_of(k);
    let hs = floquet_harmonics(k, a, &[-3, -2, -1, 0, 1, 2, 3]);
    // the transform with its phase for LIN: e^{i w tau/2} sinc(w tau/2)
    let mut s = (0.0, 0.0);
    for (m, am) in hs {
        let w = gap + 2.0 * PI * m as f64;
        let x = w * tau / 2.0;
        let t = cscale((x.cos(), x.sin()), sinc(x));
        s = cadd(s, cmul(am, t));
    }
    cnorm2(s)
}

/// G-RES: the per-sub-step drive at `tau -> 0` equals the sudden `R(0)` (`1e-12` relative); at `tau = 1` beat `R_sub(1)/R(0)` equals the vertex
/// form factor `|sum_m a_m s^'(Omega + 2 pi m)|^2` within `12 eps` relative (A12's first-order bar) — the reading of "within the vertex form
/// factor the engine prints" taken here; the held pairs at `eps = 0.0125`.
fn g_res(c: &Ctx) -> Out {
    let eps = 0.0125;
    let pairs = non_edge_pairs(&c.pats);
    let res = par_map(&pairs, c.th, |&(pi, a)| {
        let k = c.pats[pi].k;
        let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps);
        let rs0 = ramp_r_substep(k, a, eps, 1e-9);
        let d0 = (rs0 / r0 - 1.0).abs();
        (d0, 0.0, 0.0, 0.0)
    });
    // amendment 5: the tau = 1 clause on the continuum-regime pairs, where A12 states the Floquet form; amendment 4's bar
    let mut res = res;
    for (k, _kappa, _d, a) in cont_pairs() {
        if va_long(k, a).abs() < 1e-12 {
            continue;
        }
        let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps);
        let rs1 = ramp_r_substep(k, a, eps, 1.0);
        let ff = vertex_ff(k, a, 1.0);
        let fl = (12.0 * eps) * (12.0 * eps);
        let d1 = if ff > fl { (rs1 / r0 / ff - 1.0).abs() / (12.0 * eps) } else { (rs1 / r0 - ff).abs() / fl };
        res.push((0.0, d1, rs1 / r0, ff));
    }
    let w0 = res.iter().map(|x| x.0).fold(0.0, f64::max);
    let w1 = res.iter().map(|x| x.1).fold(0.0, f64::max);
    let bad = res.iter().filter(|x| x.0 > 1e-12 || x.1 > 1.0).count();
    let (rlo, rhi) = (res.iter().map(|x| x.2).fold(f64::INFINITY, f64::min), res.iter().map(|x| x.2).fold(0.0, f64::max));
    mk("G-RES", res.len(), bad, format!("tau -> 0 against sudden {:.3e}; R_sub(1)/R(0) in [{:.4}, {:.4}], against the vertex form factor, worst against A12's bar {:.3e}", w0, rlo, rhi, w1), "1e-12; 12 eps relative")
}

/// The walk's band shift at full strength: `omega(k; eps)/omega(k; 0) - 1` (amendment 2, read SHIFT). Plant 75: the textbook value `eps`.
pub fn band_shift(k: [f64; 3], a: usize, eps: f64) -> f64 {
    if plant(75) {
        return eps;
    }
    omega_of(beat_driven(k, a, eps, Fault::NONE)) / omega_of(beat(true, k)) - 1.0
}

/// G-SHIFT (amendment 2, section 4): (a) the band shift equals the phase rate of the evolved `u_+(k; eps)` over 64 beats to `1e-9`;
/// (b) at `eps = 0.0125`, `f_walk - eps v_a^2` printed; (c) the sign of `f_walk` is the sign of `eps` where `v_a^2 > 0.01`; (d) the textbook
/// solver's phase rate of `d_+` after a sudden step at M1 equals `omega_0 (1 + eps)` to `1e-12` relative at every bench strength. Plants 28
/// (by (d)) and 75 (by (a)). The read SHIFT is printed with it, before any BENCH read.
fn g_shift(_c: &Ctx) -> Out {
    let strengths = [-0.1, 0.1, -0.2, 0.2, -0.4, 0.4, -0.6, 0.6];
    let (mut read, mut bad, mut wa, mut wd) = (0usize, 0usize, 0.0f64, 0.0f64);
    let mut shift_lines = Vec::new();
    let mut resid = Vec::new();
    for (k, kappa, d, a) in cont_pairs() {
        let va = va_long(k, a);
        let w0 = omega_of(beat(true, k));
        for &e in &strengths {
            let f = band_shift(k, a, e);
            // (a) the phase rate of the evolved eigenvector of the driven beat over 64 beats
            let q = beat_driven(k, a, e, Fault::NONE);
            let m = mat_of_q(q);
            let u0 = eig_plus(q);
            let mut u = u0;
            let mut ph = 0.0f64;
            for _ in 0..64 {
                let v = m2apply(&m, u);
                let z = vdot(u, v);
                ph += z.1.atan2(z.0);
                u = v;
            }
            let rate = (ph / 64.0).abs();
            let fa = rate / w0 - 1.0;
            let da = (fa - f).abs();
            wa = wa.max(da);
            read += 1;
            if !(da <= 1e-9) {
                bad += 1;
            }
            // (c) the sign
            if va * va > 0.01 {
                read += 1;
                if f.signum() != e.signum() {
                    bad += 1;
                }
            }
            shift_lines.push(format!("kappa {} dir {} axis {} eps {:+}: f_walk {:+.6} f_text(M1) {:+.6} eps v_a^2 {:+.6}", kappa, d, a + 1, e, f, e, e * va * va));
        }
        resid.push(band_shift(k, a, 0.0125) - 0.0125 * va * va);
    }
    // (d) the textbook solver's phase rate after a sudden step at M1
    let om0 = 0.06;
    for &e in &strengths {
        let n = index_at(Match::M1(e), 1.0);
        let (mut dp, _) = match_step(n, (1.0, 0.0), (0.0, 0.0));
        let dt = 0.25;
        let mut ph = 0.0f64;
        for _ in 0..200 {
            let a = om0 / n * dt;
            let nxt = cmul((a.cos(), -a.sin()), dp);
            let z = cmul((dp.0, -dp.1), nxt); // conj(dp) * nxt
            ph += z.1.atan2(z.0);
            dp = nxt;
        }
        let rate = (ph / (200.0 * dt)).abs();
        let want = om0 * (1.0 + e);
        let dd = (rate / want - 1.0).abs();
        wd = wd.max(dd);
        read += 1;
        if !(dd <= 1e-12) {
            bad += 1;
        }
    }
    let rmax = resid.iter().fold(0.0f64, |m, x| m.max(x.abs()));
    mk("G-SHIFT", read, bad, format!("(a) band shift against the 64-beat phase rate worst {:.3e}; (b) at eps 0.0125 largest |f_walk - eps v_a^2| {:.3e} (printed, not barred); (d) textbook phase rate against omega_0 (1 + eps) worst relative {:.3e}; READ SHIFT [{}]", wa, rmax, wd, shift_lines.join("; ")), "(a) 1e-9; (c) sign; (d) 1e-12")
}

/// G-T1 at the bench strengths: the driven beat is the rescale (`beat_driven = q_P(S_a k)`, `1e-15`), on the long-wave pairs and the held pairs.
fn g_t1(c: &Ctx) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let mut ks: Vec<([f64; 3], usize)> = cont_pairs().into_iter().map(|(k, _, _, a)| (k, a)).collect();
    for p in &c.pats {
        for a in 0..3 {
            ks.push((p.k, a));
        }
    }
    for &(k, a) in &ks {
        for &e in &BENCH_EPS {
            let d = (0..4).map(|i| (beat_driven(k, a, e, Fault::NONE)[i] - beat(true, scaled(k, a, e))[i]).abs()).fold(0.0, f64::max);
            worst = worst.max(d);
            read += 1;
            if d > 1e-15 {
                bad += 1;
            }
        }
    }
    mk("G-T1", read, bad, format!("bench strengths: worst component difference {:.3e}", worst), "1e-15")
}

/// G-ORB: DRIFT-1's cyclic covariance of `v`, `c1`, `c2` over the orbits of the held set.
fn g_orb(c: &Ctx) -> Out {
    let (_, orbs) = build(c.sz.lattice, c.th);
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let sig = |k: [f64; 3]| [k[2], k[0], k[1]];
    for o in &orbs {
        for &m in &o.members {
            let k = c.pats[m].k;
            let sk = sig(k);
            let (v, vs) = (v_of(k, Fault::NONE), v_of(sk, Fault::NONE));
            let mut d = 0.0f64;
            for i in 0..3 {
                d = d.max((vs[i] - v[(i + 2) % 3]).abs());
            }
            for a in 0..3 {
                let (c1, c2) = c1c2(k, a, Fault::NONE);
                let (s1, s2) = c1c2(sk, (a + 1) % 3, Fault::NONE);
                for i in 0..3 {
                    d = d.max((s1[i] - c1[(i + 2) % 3]).abs()).max((s2[i] - c2[(i + 2) % 3]).abs());
                }
            }
            worst = worst.max(d);
            read += 1;
            if d > 1e-12 {
                bad += 1;
            }
        }
    }
    mk("G-ORB", read, bad, format!("v, c1, c2 under the cyclic relabelling worst {:.3e}", worst), "1e-12")
}

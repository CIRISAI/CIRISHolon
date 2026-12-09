//! The mode arm's gates (stake section 7, set `modes`): G-A, G-X, G-REP, G-GP, G-AX, G-C1, G-EDGE, G-DBL, G-LIPS-R, G-CUT, G-O1, G-P1,
//! G-ETA, G-A6. Each gate prints its count of points read; a gate with nothing read is red (`mk`).
use super::*;
use holon_closure::drift2::line::{front_run, hard_front, Line, LineCfg, RunSpec};
use holon_closure::drift2::plant;
use holon_closure::drift2::modes::*;
use holon_closure::held_charge;
use std::f64::consts::PI;

pub fn gates() -> Vec<G> {
    vec![
        G { name: "G-A", set: "modes", run: g_a },
        G { name: "G-X", set: "modes", run: g_x },
        G { name: "G-REP", set: "modes", run: g_rep },
        G { name: "G-GP", set: "modes", run: g_gp },
        G { name: "G-AX", set: "modes", run: g_ax },
        G { name: "G-C1", set: "modes", run: g_c1 },
        G { name: "G-EDGE", set: "modes", run: g_edge },
        G { name: "G-DBL", set: "modes", run: g_dbl },
        G { name: "G-LIPS-R", set: "modes", run: g_lips },
        G { name: "G-CUT", set: "modes", run: g_cut },
        G { name: "G-O1", set: "modes", run: g_o1 },
        G { name: "G-P1", set: "modes", run: g_p1 },
        G { name: "G-ETA", set: "modes", run: g_eta },
        G { name: "G-A6", set: "modes", run: g_a6 },
    ]
}

/// Every `(kind, R)` of the stake: N, and flat, rect, fej at `R = 1, 2, 4, 8`.
pub fn kinds() -> Vec<(Kind, usize)> {
    let mut v = vec![(Kind::N, 0usize)];
    for k in [Kind::Flat, Kind::Rect, Kind::Fej] {
        for r in [1usize, 2, 4, 8] {
            v.push((k, r));
        }
    }
    v
}

pub fn kr_name(k: Kind, r: usize) -> String {
    if k == Kind::N {
        "N".into()
    } else {
        format!("{}_{}", k.name(), r)
    }
}

pub fn qdiff(a: Q, b: Q) -> f64 {
    (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max)
}

pub fn mdiff(a: &M2, b: &M2) -> f64 {
    let mut m = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            m = m.max((a[i][j].0 - b[i][j].0).abs()).max((a[i][j].1 - b[i][j].1).abs());
        }
    }
    m
}

// ------------------------------------------------------------------------------------------------------------------------------

const WANT_COUNTS: [usize; 15] = [0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12];
const WANT_SINGLE: [usize; 15] = [0, 0, 8, 2, 2, 0, 0, 8, 2, 2, 0, 0, 8, 2, 2];

/// G-A: DRIFT-1's held-set gate, unchanged in its counts.
fn g_a(c: &Ctx) -> Out {
    let list = held_charge::held_list(c.sz.lattice, held_charge::Plant::None, c.th);
    let mut counts = [0usize; 15];
    let mut single = [0usize; 15];
    let mut by_n = [0usize; 4];
    for h in &list {
        for &p in &h.places {
            counts[p] += 1;
        }
        if h.places.len() == 1 {
            single[h.places[0]] += 1;
        }
        if h.places.len() < 4 {
            by_n[h.places.len()] += 1;
        }
    }
    let mult4 = list.iter().all(|h| h.m32.iter().all(|m| m % 4 == 0));
    let (pats, orbs) = patterns_of(&list);
    let orb_ok = orbs.len() == 36 && orbs.iter().all(|o| o.members.len() == 3);
    let edge_pairs: usize = pats.iter().map(|p| p.edge.iter().filter(|&&e| e).count()).sum();
    let nonedge = non_edge_pairs(&pats).len();
    let ok = counts == WANT_COUNTS && list.len() == 108 && single == WANT_SINGLE && (by_n[1], by_n[2], by_n[3]) == (36, 60, 12) && mult4 && orb_ok && nonedge == 300;
    mk(
        "G-A",
        list.len(),
        (!ok) as usize,
        format!("lattice {}: counts {:?}; distinct {}; one-place {:?}; by places {:?}; m32 multiples of 4 {}; orbits {} (size 3 {}); edge pairs {}; non-edge pairs {}", c.sz.lattice, counts, list.len(), single, &by_n[1..], mult4, orbs.len(), orb_ok, edge_pairs, nonedge),
        "DRIFT-1 counts; 300 non-edge pairs",
    )
}

/// G-X: DRIFT-1's cross-lattice gate (32 against 16).
fn g_x(c: &Ctx) -> Out {
    let cross = if c.sz.lattice == 32 { 16 } else { 32 };
    let a = held_charge::held_list(c.sz.lattice, held_charge::Plant::None, c.th);
    let b = held_charge::held_list(cross, held_charge::Plant::None, c.th);
    let same = a.len() == b.len() && a.iter().zip(b.iter()).all(|(x, y)| x.m32 == y.m32 && x.places == y.places);
    let k_same = a.iter().zip(b.iter()).all(|(x, y)| (0..3).all(|i| (lift_m32(x.m32)[i] - lift_m32(y.m32)[i]).abs() < 1e-15));
    mk("G-X", a.len().min(b.len()), (!(same && k_same)) as usize, format!("lattice {} against {}: same m32 and places {}, same lifted momenta {}", c.sz.lattice, cross, same, k_same), "identical")
}

/// G-REP: `beat_ext` against `q_P(phi(k))`, 108 patterns, 3 axes, `+-` ladder, every `(kind, R)`, per component, bar `1e-15` as written.
fn g_rep(c: &Ctx) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let mut hist = [0usize; 4];
    for p in &c.pats {
        for a in 0..3 {
            for &e in &LADDER {
                for lam in [e, -e] {
                    for (kind, r) in kinds() {
                        let x = beat_ext(p.k, a, lam, kind, r);
                        let y = beat(true, phi_of(p.k, a, lam, kind, r));
                        let d = qdiff(x, y);
                        worst = worst.max(d);
                        read += 1;
                        let h = if d <= 1e-15 { 0 } else if d <= 2.2e-15 { 1 } else if d <= 8.8e-15 { 2 } else { 3 };
                        hist[h] += 1;
                        if d > 1e-15 {
                            bad += 1;
                        }
                    }
                }
            }
        }
    }
    mk("G-REP", read, bad, format!("worst component difference {:.3e}; counts <=1e-15 {}, (1e-15,2.2e-15] {}, (2.2e-15, 8.8e-15] {}, above {}", worst, hist[0], hist[1], hist[2], hist[3]), "1e-15 (stake section 7 as written; its derivation 20 x 1.1e-16 x 4 = 8.8e-15)")
}

/// G-GP: the closed forms of A5 against the coefficient sums (4096 momenta, `1e-13`), `g(0) = g(pi) = 0` and `int_0^pi g' = 0` (`1e-13`),
/// the flat Taylor orders 1 to `2R` (`1e-12`).
fn g_gp(_c: &Ctx) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let (mut w_cf, mut w_end, mut w_int, mut w_tay) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let gl = holon_closure::drift2::ramp::gauss_legendre(24);
    let mut fails: Vec<String> = Vec::new();
    for kind in [Kind::Flat, Kind::Rect, Kind::Fej] {
        for r in [1usize, 2, 4, 8] {
            for i in 0..4096 {
                let k = -PI + 2.0 * PI * (i as f64 + 0.5) / 4096.0;
                let d = (gp_closed(kind, r, k) - gp_of(kind, r, k)).abs();
                w_cf = w_cf.max(d);
                read += 1;
                if d > 1e-13 {
                    bad += 1;
                    fails.push(format!("{}_{} k={:+.6} d={:.1e}", kind.name(), r, k, d));
                }
            }
            let e = g_of(kind, r, 0.0).abs().max(g_of(kind, r, PI).abs());
            // int_0^pi g' by Gauss-Legendre of 24 points (exact for a trigonometric polynomial of degree 8 to rounding)
            let int: f64 = gl.iter().map(|&(x, w)| w * PI / 2.0 * gp_of(kind, r, PI / 2.0 * (x + 1.0))).sum();
            w_end = w_end.max(e);
            w_int = w_int.max(int.abs());
            read += 2;
            if e > 1e-13 {
                bad += 1;
            }
            if int.abs() > 1e-13 {
                bad += 1;
            }
            if kind == Kind::Flat {
                // Taylor coefficient of order 2m+1 of g: (-1)^m sum_n c_n n^{2m+1}/(2m+1)!; want 1 at m = 0 and 0 for 1 <= m <= R-1 (orders 1 to 2R;
                // the even orders vanish identically)
                let cs = coeffs(kind, r);
                let mut fact = 1.0f64;
                for m in 0..r {
                    if m > 0 {
                        fact *= ((2 * m) * (2 * m + 1)) as f64;
                    }
                    let s: f64 = cs.iter().enumerate().map(|(i, cn)| cn * ((i + 1) as f64).powi(2 * m as i32 + 1)).sum::<f64>() / fact;
                    let want = if m == 0 { 1.0 } else { 0.0 };
                    let d = (s - want).abs();
                    w_tay = w_tay.max(d);
                    read += 1;
                    if d > 1e-12 {
                        bad += 1;
                    }
                }
            }
        }
    }
    let gam: Vec<String> = [1usize, 2, 4, 8].iter().map(|&r| format!("{:.6}", gamma_r(r))).collect();
    mk("G-GP", read, bad, format!("failing points {} [{}]; closed form against sum {:.3e}; |g(0)|,|g(pi)| {:.3e}; |int_0^pi g'| {:.3e}; flat Taylor {:.3e}; gamma_R(1,2,4,8) = {}", fails.len(), { let mut f = fails.clone(); f.truncate(12); f.join("; ") }, w_cf, w_end, w_int, w_tay, gam.join(", ")), "1e-13, 1e-13, 1e-13, 1e-12")
}

/// The fold sign of A4 on the axis wave: `+1` if `E mod 2 pi` lies in `(0, pi)`, `-1` in `(pi, 2 pi)`. Plant 40: `sign(E)`.
pub fn fold_sign(e: f64) -> f64 {
    if plant(40) {
        return e.signum();
    }
    if e.rem_euclid(2.0 * PI) < PI {
        1.0
    } else {
        -1.0
    }
}

/// G-AX: the finite-difference `v_a` of `beat_ext` on the axis wave against `s (1 + lambda g')`, `k_a` in `{0.3, pi/4, pi/2, 3 pi/4}`, all
/// `(kind, R)`, the ladder strengths and the three axes; points with `E mod pi` within `1e-4` of 0 excluded and listed; `|v_a|` and `s` read
/// separately; a read set with no negative sign is red. The same at `lambda = 1` for D_2 (`s * 2`, `E = 6 k_a`).
fn g_ax(_c: &Ctx) -> Out {
    let (mut read, mut bad, mut worst, mut worst_abs) = (0usize, 0usize, 0.0f64, 0.0f64);
    let (mut neg, mut excl, mut sign_bad) = (0usize, Vec::new(), 0usize);
    let mut at_half_neg = true;
    let mut at_3q_pos = true;
    let kas = [0.3, PI / 4.0, PI / 2.0, 3.0 * PI / 4.0];
    for a in 0..3 {
        for &ka in &kas {
            let mut k = [0.0f64; 3];
            k[a] = ka;
            for (kind, r) in kinds() {
                for &lam in &LADDER {
                    let e = 3.0 * (ka + lam * g_of(kind, r, ka));
                    let dist = e.rem_euclid(PI).min(PI - e.rem_euclid(PI));
                    if dist < 1e-4 {
                        excl.push(format!("{} k_a={:.4} a={} lam={}", kr_name(kind, r), ka, a, lam));
                        continue;
                    }
                    let v = v_fd_ext(k, a, lam, kind, r, 1e-6)[a];
                    let s = fold_sign(e);
                    let want = s * (1.0 + lam * gp_of(kind, r, ka));
                    let d = (v - want).abs();
                    let dabs = (v.abs() - (1.0 + lam * gp_of(kind, r, ka)).abs()).abs();
                    worst = worst.max(d);
                    worst_abs = worst_abs.max(dabs);
                    read += 1;
                    if v < 0.0 {
                        neg += 1;
                    }
                    if v.signum() != s {
                        sign_bad += 1;
                    }
                    if (ka - PI / 2.0).abs() < 1e-12 && s > 0.0 {
                        at_half_neg = false;
                    }
                    if (ka - 3.0 * PI / 4.0).abs() < 1e-12 && s < 0.0 {
                        at_3q_pos = false;
                    }
                    if d > 1e-9 {
                        bad += 1;
                    }
                }
            }
            // D_2 at lambda = 1: the symbol's band velocity (analytic) and the finite difference of its eigenphase
            let e = 6.0 * ka;
            let dist = e.rem_euclid(PI).min(PI - e.rem_euclid(PI));
            if dist < 1e-4 {
                excl.push(format!("D_2 k_a={:.4} a={}", ka, a));
            } else {
                let om = |x: f64| {
                    let mut kk = k;
                    kk[a] = x;
                    let (u, _) = symbol(Ext::D(2), a, 1.0, kk);
                    let tr = cadd(u[0][0], u[1][1]);
                    (tr.0 / 2.0).clamp(-1.0, 1.0).acos()
                };
                let v = (om(ka + 1e-6) - om(ka - 1e-6)) / 2e-6 / 3.0;
                let s = fold_sign(e);
                let d = (v - 2.0 * s).abs();
                worst = worst.max(d);
                read += 1;
                if v < 0.0 {
                    neg += 1;
                }
                if d > 1e-9 {
                    bad += 1;
                }
            }
        }
    }
    if neg == 0 || !at_half_neg || !at_3q_pos {
        bad += 1;
    }
    mk(
        "G-AX",
        read,
        bad,
        format!("worst |v_fd - s(1 + lam g')| {:.3e}; worst ||v| - (1 + lam g')| {:.3e}; sign mismatches {}; negative reads {}; s at pi/2 all -1 {}; s at 3pi/4 all +1 {}; excluded {} [{}]", worst, worst_abs, sign_bad, neg, at_half_neg, at_3q_pos, excl.len(), excl.join("; ")),
        "1e-9; at least one negative sign; s(pi/2) = -1, s(3pi/4) = +1",
    )
}

/// The bar of G-C1 for `(kind, R)`: `1e-5` (c1) and `2e-5` (c2) times `growth = max(1, max |g|/pi, max |g'|)` rounded up to one decimal.
pub fn c1_bars(kind: Kind, r: usize) -> (f64, f64, f64) {
    let gr = if kind == Kind::N { 1.0 } else { growth(kind, r) };
    (gr, 1e-5 * gr, 2e-5 * gr)
}

/// G-C1: `c1c2_gen` against the Richardson finite difference of `beat_ext` (`h = 0.003125`), 300 non-edge rows per `(kind, R)`.
fn g_c1(c: &Ctx) -> Out {
    let pairs = non_edge_pairs(&c.pats);
    let mut items = Vec::new();
    for (kind, r) in kinds() {
        for &(pi, a) in &pairs {
            items.push((kind, r, pi, a));
        }
    }
    let res = par_map(&items, c.th, |&(kind, r, pi, a)| {
        let k = c.pats[pi].k;
        let (g1, g2) = c1c2_gen(k, a, kind, r);
        let (f1, f2) = c1c2_ext_check(k, a, kind, r, 0.003125);
        let d1 = (0..3).map(|b| (g1[b] - f1[b]).abs()).fold(0.0, f64::max);
        let d2 = (0..3).map(|b| (g2[b] - f2[b]).abs()).fold(0.0, f64::max);
        (d1, d2)
    });
    let (mut bad, mut lines) = (0usize, Vec::new());
    for (kind, r) in kinds() {
        let (gr, b1, b2) = c1_bars(kind, r);
        let (mut w1, mut w2) = (0.0f64, 0.0f64);
        for (i, it) in items.iter().enumerate() {
            if it.0 == kind && it.1 == r {
                w1 = w1.max(res[i].0);
                w2 = w2.max(res[i].1);
                if res[i].0 > b1 || res[i].1 > b2 {
                    bad += 1;
                }
            }
        }
        lines.push(format!("{} growth {:.1} c1 {:.2e}/{:.1e} c2 {:.2e}/{:.1e}", kr_name(kind, r), gr, w1, b1, w2, b2));
    }
    mk("G-C1", items.len(), bad, lines.join("; "), "1e-5 and 2e-5 times the growth of the kind")
}

/// The edge-plane momenta of the lattice: `(k_b, k_c)` on the grid `2 pi j/L`.
pub fn edge_plane(l: usize) -> Vec<(f64, f64)> {
    let mut v = Vec::new();
    for i in 0..l {
        for j in 0..l {
            v.push((lattice_k([i, 0, 0], l)[0], lattice_k([j, 0, 0], l)[0]));
        }
    }
    v
}

/// G-EDGE: `Delta` odd in `lambda` (`1e-14`), `Delta(1) = Delta(2) = 0` (`1e-14`), `Delta(0.5) > 1e-3` at some edge mode, the ratio to the
/// first-order law at `lambda = 0.0125` in `[0.99, 1.01]` on the edge modes with `|sin(omega) v_a| > 0.1` (plant 41: `0.5`), count above zero.
fn g_edge(c: &Ctx) -> Out {
    let l = c.sz.lattice;
    let thr = if plant(41) { 0.5 } else { 0.1 };
    let (mut read, mut bad) = (0usize, 0usize);
    let (mut w_odd, mut w_whole, mut max_half, mut qual, mut rmin, mut rmax, mut max_sv) = (0.0f64, 0.0f64, 0.0f64, 0usize, f64::INFINITY, 0.0f64, 0.0f64);
    for a in 0..3 {
        for &(kb, kc) in &edge_plane(l) {
            for &lam in &[0.0125, 0.025, 0.05, 0.5, 1.0, 2.0] {
                let d = edge_delta(kb, kc, a, lam) + edge_delta(kb, kc, a, -lam);
                w_odd = w_odd.max(d.abs());
                read += 1;
                if d.abs() > 1e-14 {
                    bad += 1;
                }
            }
            for &lam in &[1.0, 2.0] {
                let d = edge_delta(kb, kc, a, lam).abs();
                w_whole = w_whole.max(d);
                read += 1;
                if d > 1e-14 {
                    bad += 1;
                }
            }
            max_half = max_half.max(edge_delta(kb, kc, a, 0.5).abs());
            let (law, sv) = edge_law(kb, kc, a, 0.0125);
            max_sv = max_sv.max(sv.abs());
            if sv.abs() > thr {
                let r = edge_delta(kb, kc, a, 0.0125) / law;
                qual += 1;
                read += 1;
                rmin = rmin.min(r);
                rmax = rmax.max(r);
                if !(0.99..=1.01).contains(&r) {
                    bad += 1;
                }
            }
        }
    }
    if max_half <= 1e-3 {
        bad += 1;
    }
    if qual == 0 {
        bad += 1;
    }
    mk("G-EDGE", read, bad, format!("lattice {}: odd part {:.3e}; Delta(1), Delta(2) {:.3e}; max |Delta(0.5)| {:.4e}; max |sin(omega) v_a| on the plane {:.4}; qualifying modes (> {}) {}; ratio to first order in [{:.5}, {:.5}]", l, w_odd, w_whole, max_half, max_sv, thr, qual, rmin, rmax), "1e-14; 1e-14; > 1e-3; [0.99, 1.01]; count > 0")
}

/// The plane-wave map of the line walker for one beat at `k` (drive axis `a`), as a 2x2 matrix in the standard basis, on a ring of `n` half-cells.
pub fn line_map(cfg: &LineCfg, k: [f64; 3]) -> M2 {
    let n = cfg.n;
    let a = cfg.a;
    let mut kh = [0.0f64; 3];
    for b in 0..3 {
        kh[b] = k[b] / 2.0;
    }
    let mut out = M2_ZERO;
    for s in 0..2usize {
        let mut ln = Line::new(cfg.clone(), kh);
        for y in 0..n {
            let ph = kh[a] * y as f64;
            let e = (ph.cos(), ph.sin());
            if s == 0 {
                ln.u[y] = e;
            } else {
                ln.d[y] = e;
            }
        }
        ln.beat();
        // project on the plane wave at site 0 (the map is diagonal in k): amplitude at y = 0 over e^{i kh 0} = 1, averaged over sites
        let mut acc = [(0.0, 0.0); 2];
        for y in 0..n {
            let ph = -kh[a] * y as f64;
            let e = (ph.cos(), ph.sin());
            acc[0] = cadd(acc[0], cmul(e, ln.u[y]));
            acc[1] = cadd(acc[1], cmul(e, ln.d[y]));
        }
        out[0][s] = cscale(acc[0], 1.0 / n as f64);
        out[1][s] = cscale(acc[1], 1.0 / n as f64);
    }
    out
}

/// G-DBL: D_2 and D_3 equal `q_P(S_a k)` for all modes of the lattice (`1e-12`), as the mode-level symbol and as the line walker's plane-wave
/// map; the hard front of the delta start after `N` frames is `(1 + lambda) N` exactly.
fn g_dbl(c: &Ctx) -> Out {
    let l = c.sz.lattice;
    let (mut read, mut bad, mut w_sym, mut w_line) = (0usize, 0usize, 0.0f64, 0.0f64);
    let mut fronts = Vec::new();
    for m in [2usize, 3] {
        let lam = (m - 1) as f64;
        for a in 0..3 {
            let cfg = LineCfg::new(2 * l, a, Ext::D(m), lam);
            let idx: Vec<usize> = (0..l * l * l).collect();
            let rs = par_map(&chunks(idx.len(), c.th * 4), c.th, |&(lo, hi)| {
                let (mut ws, mut wl) = (0.0f64, 0.0f64);
                for i in lo..hi {
                    let k = lattice_k([i / (l * l), (i / l) % l, i % l], l);
                    let want = mat_of_q(beat(true, scaled(k, a, lam)));
                    let (u, _) = symbol(Ext::D(m), a, lam, k);
                    ws = ws.max(mdiff(&u, &want));
                    wl = wl.max(mdiff(&line_map(&cfg, k), &want));
                }
                (ws, wl)
            });
            for (ws, wl) in rs {
                w_sym = w_sym.max(ws);
                w_line = w_line.max(wl);
            }
            read += l * l * l;
            // the hard front
            let n = 2 * c.sz.ring;
            let beats = c.sz.frames / 3;
            let sp = RunSpec { cfg: LineCfg::new(n, a, Ext::D(m), lam), start: n / 2, beats, checks: vec![beats], grid: c.sz.grid, th: c.th };
            let fr = front_run(&sp);
            let f = hard_front(&fr.profiles[0], n / 2);
            let want = (1.0 + lam) * (3 * beats) as f64;
            fronts.push(format!("D_{} axis {} front {} (want {})", m, a + 1, f, want));
            read += 1;
            if f != want {
                bad += 1;
            }
        }
    }
    if w_sym > 1e-12 {
        bad += 1;
    }
    if w_line > 1e-12 {
        bad += 1;
    }
    mk("G-DBL", read, bad, format!("lattice {}: symbol against q_P(S_a k) {:.3e}; line map against q_P(S_a k) {:.3e}; {}", l, w_sym, w_line, fronts.join("; ")), "1e-12; front (1 + lambda) N exactly")
}

/// G-LIPS-R: random finite-range symbols `U(k) = V_d S(k) ... V_1 S(k) V_0` with `S(k) = diag(e^{-i k}, e^{i k})` (range `d` cells, `d` = 1 to
/// 4) and Haar-like random `SU(2)` factors; the analytic `|d omega/dk|` (product rule) is at most `d (1 + 1e-12)` on `10^6` points. Points
/// within `1e-6` of a band touching (`sin omega < 1e-6`) are counted and excluded (the formula is 0/0 there).
fn g_lips(c: &Ctx) -> Out {
    let circuits = 1000usize;
    let per = 1000usize;
    let items: Vec<usize> = (0..circuits).collect();
    let res = par_map(&items, c.th, |&ci| {
        let mut rng = Rng(0xD21F_2000 + ci as u64);
        let d = 1 + ci % 4;
        let vs: Vec<M2> = (0..=d)
            .map(|_| {
                let th = [(rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI];
                holon_closure::drift2::slab::su2(th, 1.0)
            })
            .collect();
        let (mut worst, mut excl, mut viol) = (0.0f64, 0usize, 0usize);
        for _ in 0..per {
            let k = (rng.next() * 2.0 - 1.0) * PI;
            let mut u = vs[0];
            let mut du = M2_ZERO;
            for j in 1..=d {
                let s: M2 = [[(k.cos(), -k.sin()), (0.0, 0.0)], [(0.0, 0.0), (k.cos(), k.sin())]];
                let ds: M2 = [[(-k.sin(), -k.cos()), (0.0, 0.0)], [(0.0, 0.0), (-k.sin(), k.cos())]];
                // u <- V_j S u
                let nu = m2mul(&s, &u);
                let ndu = m2add(&m2mul(&ds, &u), &m2mul(&s, &du));
                u = m2mul(&vs[j], &nu);
                du = m2mul(&vs[j], &ndu);
            }
            let ct = 0.5 * (u[0][0].0 + u[1][1].0);
            let st = (1.0 - ct * ct).max(0.0).sqrt();
            if st < 1e-6 {
                excl += 1;
                continue;
            }
            let dct = 0.5 * (du[0][0].0 + du[1][1].0);
            let w = (dct / st).abs();
            let ratio = w / d as f64;
            worst = worst.max(ratio);
            if w > d as f64 * (1.0 + 1e-12) {
                viol += 1;
            }
        }
        (worst, excl, viol)
    });
    let worst = res.iter().map(|x| x.0).fold(0.0, f64::max);
    let excl: usize = res.iter().map(|x| x.1).sum();
    let viol: usize = res.iter().map(|x| x.2).sum();
    mk("G-LIPS-R", circuits * per - excl, viol, format!("{} circuits x {} points, ranges 1 to 4; worst |omega'|/d {:.15}; excluded at band touching {}", circuits, per, worst, excl), "|omega'| <= d (1 + 1e-12)")
}

/// The three cuts whose offsets are read (B7): `0x14` (A7's), `0x00`, `0x7f`.
pub const OFFSET_CUTS: [u32; 3] = [0x14, 0x00, 0x7f];

/// G-CUT: the 128 cuts at the same offset against `U_P` over 1000 random `k` (`1e-13`), `max |v|` over the lattice (`1 + 1e-6`); offsets 1, 4, 9
/// of three cuts: `max |omega_off - omega| < 1e-13` and `max |v|` within `1e-13` of the same-offset value; `max |U_off - U|` printed.
fn g_cut(c: &Ctx) -> Out {
    let l = c.sz.lattice;
    let mut rng = Rng(0x00C0_7D21);
    let ks: Vec<[f64; 3]> = (0..1000).map(|_| [(rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI]).collect();
    let lat: Vec<[f64; 3]> = (0..l * l * l).map(|i| lattice_k([i / (l * l), (i / l) % l, i % l], l)).collect();
    let masks: Vec<u32> = (0..128).collect();
    let res = par_map(&masks, c.th, |&mask| {
        let list = cut_beat(mask, 0);
        let mut du = 0.0f64;
        for k in &ks {
            du = du.max(mdiff(&mat_of_q(q_of_list(&list, *k)), &mat_of_q(beat(true, *k))));
        }
        let mut vmax = 0.0f64;
        for k in &lat {
            let (_, g) = omega_grad_list(&list, *k);
            for b in 0..3 {
                vmax = vmax.max((g[b] / 3.0).abs());
            }
        }
        (du, vmax)
    });
    let mut bad = 0usize;
    let wu = res.iter().map(|x| x.0).fold(0.0, f64::max);
    let wv = res.iter().map(|x| x.1).fold(0.0, f64::max);
    bad += res.iter().filter(|x| x.0 >= 1e-13 || x.1 > 1.0 + 1e-6).count();
    let mut offl = Vec::new();
    let mut read = 128 * (ks.len() + lat.len());
    for &mask in &OFFSET_CUTS {
        let base = cut_beat(mask, 0);
        let vbase = res[mask as usize].1;
        for off in [1usize, 4, 9] {
            let list = cut_beat(mask, off);
            let (mut dom, mut dmu) = (0.0f64, 0.0f64);
            for k in &ks {
                let (qa, qb) = (q_of_list(&list, *k), q_of_list(&base, *k));
                dom = dom.max((omega_of(qa) - omega_of(qb)).abs());
                dmu = dmu.max(mdiff(&mat_of_q(qa), &mat_of_q(qb)));
            }
            let mut vmax = 0.0f64;
            for k in &lat {
                let (_, g) = omega_grad_list(&list, *k);
                for b in 0..3 {
                    vmax = vmax.max((g[b] / 3.0).abs());
                }
            }
            read += ks.len() + lat.len();
            if dom >= 1e-13 || (vmax - vbase).abs() > 1e-13 {
                bad += 1;
            }
            offl.push(format!("0x{:02x}+{}: |dw| {:.2e} |dv| {:.2e} |U_off-U| {:.3}", mask, off, dom, (vmax - vbase).abs(), dmu));
        }
    }
    mk("G-CUT", read, bad, format!("128 cuts: max |U_cut - U_P| {:.3e}, max |v| {:.12}; offsets: {}", wu, wv, offl.join("; ")), "1e-13; 1 + 1e-6; 1e-13; 1e-13")
}

/// G-O1: O1 on the axis wave, `|v_a| = 1` to `1e-9` with the fold sign of `E = 3 k_a + 5 eps`; `max |v_b| <= 1 + 1e-6` over the lattice for
/// O1, the only on-site member with a mode-level symbol (O2, O3, O4 depend on position: their fronts are read on the line).
fn g_o1(c: &Ctx) -> Out {
    let l = c.sz.lattice;
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let mut excl = 0usize;
    for a in 0..3 {
        for &eps in &LADDER {
            for &ka in &[0.3, PI / 4.0, PI / 2.0, 3.0 * PI / 4.0] {
                let e = 3.0 * ka + 5.0 * eps;
                let dist = e.rem_euclid(PI).min(PI - e.rem_euclid(PI));
                if dist < 1e-4 {
                    excl += 1;
                    continue;
                }
                let mut k = [0.0f64; 3];
                k[a] = ka;
                let om = |x: f64| {
                    let mut kk = k;
                    kk[a] = x;
                    let (u, _) = symbol(Ext::O1, a, eps, kk);
                    (0.5 * (u[0][0].0 + u[1][1].0)).clamp(-1.0, 1.0).acos()
                };
                let v = (om(ka + 1e-6) - om(ka - 1e-6)) / 2e-6 / 3.0;
                let d = (v - fold_sign(e)).abs();
                worst = worst.max(d);
                read += 1;
                if d > 1e-9 {
                    bad += 1;
                }
            }
        }
    }
    let mut vmax = 0.0f64;
    for a in 0..3 {
        for &eps in &LADDER {
            for i in 0..l * l * l {
                let k = lattice_k([i / (l * l), (i / l) % l, i % l], l);
                for b in 0..3 {
                    // velocity along b of the O1 beat driven on a: the symbol's derivative is along a only, so use the gradient of the
                    // quasi-energy by central difference (step 1e-6) on each axis
                    let om = |x: f64| {
                        let mut kk = k;
                        kk[b] = x;
                        let (u, _) = symbol(Ext::O1, a, eps, kk);
                        (0.5 * (u[0][0].0 + u[1][1].0)).clamp(-1.0, 1.0).acos()
                    };
                    let v = (om(k[b] + 1e-6) - om(k[b] - 1e-6)) / 2e-6 / 3.0;
                    if v.is_finite() {
                        vmax = vmax.max(v.abs());
                    }
                }
                read += 1;
            }
        }
    }
    if vmax > 1.0 + 1e-6 {
        bad += 1;
    }
    mk("G-O1", read, bad, format!("axis wave worst ||v_a| - 1| with fold sign {:.3e} (excluded at the fold {}); max |v_b| over the lattice {:.9}", worst, excl, vmax), "1e-9; 1 + 1e-6")
}

/// The exact zone-mean weight of a delta start after one beat (3 frames) under K_R (infinite-row taps): `mean_k |t_{lam/2}(k)|^8 |t_lam(k)|^2`
/// on a uniform grid of 8192 points (exact for the trigonometric polynomial of degree `10 R <= 80`).
pub fn kr_weight(r: usize, lam: f64) -> f64 {
    let n = 8192;
    let mut s = 0.0;
    for i in 0..n {
        let k = -PI + 2.0 * PI * i as f64 / n as f64;
        let t1 = cnorm2(t_symbol(lam / 2.0, r, k).0);
        let t2 = cnorm2(t_symbol(lam, r, k).0);
        s += t1.powi(4) * t2;
    }
    s / n as f64
}

/// G-P1: exact over series deficit in `[1 - 13.5 lam^2, 1 - 7.5 lam^2]`, and the shortfall `c = (1 - ratio)/lam^2` the same across the three
/// strengths to 5 % (`max c / min c - 1 <= 0.05`), at every `R`.
fn g_p1(_c: &Ctx) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let mut lines = Vec::new();
    for r in [1usize, 2, 4, 8] {
        let mut cs = Vec::new();
        for &lam in &LADDER {
            let exact = 1.0 - kr_weight(r, lam);
            let series = -2.0 * lam * lam * eta_bar(r);
            let ratio = exact / series;
            let (lo, hi) = (1.0 - 13.5 * lam * lam, 1.0 - 7.5 * lam * lam);
            read += 1;
            if !(lo..=hi).contains(&ratio) {
                bad += 1;
            }
            cs.push((1.0 - ratio) / (lam * lam));
            lines.push(format!("R={} lam={} deficit {:.6e} series {:.6e} ratio {:.6} window [{:.5},{:.5}]", r, lam, exact, series, ratio, lo, hi));
        }
        let (mn, mx) = (cs.iter().cloned().fold(f64::INFINITY, f64::min), cs.iter().cloned().fold(0.0, f64::max));
        read += 1;
        if mx / mn - 1.0 > 0.05 {
            bad += 1;
        }
        lines.push(format!("R={} c = {:.3}, {:.3}, {:.3}", r, cs[0], cs[1], cs[2]));
    }
    mk("G-P1", read, bad, lines.join("; "), "[1 - 13.5 lam^2, 1 - 7.5 lam^2]; c within 5 %")
}

/// G-ETA: `(|t_R|^2 - 1)/beta^2` at `beta = 1e-4` against `eta_R(k)` (`1e-3`, 4096 momenta), `eta_bar_R` against the numerical zone mean
/// (`1e-12`).
fn g_eta(_c: &Ctx) -> Out {
    let (mut read, mut bad, mut w1, mut w2) = (0usize, 0usize, 0.0f64, 0.0f64);
    for r in [1usize, 2, 4, 8] {
        let mut mean = 0.0;
        for i in 0..4096 {
            let k = -PI + 2.0 * PI * (i as f64 + 0.5) / 4096.0;
            let b = 1e-4;
            let v = (cnorm2(t_symbol(b, r, k).0) - 1.0) / (b * b);
            let d = (v - eta_r(r, k)).abs();
            w1 = w1.max(d);
            read += 1;
            if d > 1e-3 {
                bad += 1;
            }
            mean += eta_r(r, k) / 4096.0;
        }
        let d = (mean - eta_bar(r)).abs();
        w2 = w2.max(d);
        read += 1;
        if d > 1e-12 {
            bad += 1;
        }
    }
    let eb: Vec<String> = [1usize, 2, 4, 8].iter().map(|&r| format!("{:.4}", eta_bar(r))).collect();
    mk("G-ETA", read, bad, format!("eta against finite difference {:.3e}; eta_bar against zone mean {:.3e}; eta_bar(1,2,4,8) = {}", w1, w2, eb.join(", ")), "1e-3; 1e-12")
}

/// G-A6 (mode level): for every non-edge pair, each `(kind, R)` and the ladder, the root `k'` of `phi(k') = k_a` has `omega(phi(k')) = omega(k)`
/// (`1e-12`) and `phi'(k') v_a(k)` equals the finite-difference velocity of the slab band (`1e-9`).
fn g_a6(c: &Ctx) -> Out {
    let pairs = non_edge_pairs(&c.pats);
    let mut items = Vec::new();
    for (kind, r) in kinds() {
        for &lam in &LADDER {
            for &(pi, a) in &pairs {
                items.push((kind, r, lam, pi, a));
            }
        }
    }
    let res = par_map(&items, c.th, |&(kind, r, lam, pi, a)| {
        let k = c.pats[pi].k;
        let kp = phi_root(kind, r, lam, k[a]);
        let om_in = |x: f64| {
            let mut kk = k;
            kk[a] = x + lam * g_of(kind, r, x);
            omega_of(beat(true, kk))
        };
        let d1 = (om_in(kp) - omega_of(beat(true, k))).abs();
        let vin = phi_prime(kind, r, lam, kp) * omega_grad(k).1[a] / 3.0;
        let h = 1e-5;
        let vfd = (om_in(kp + h) - om_in(kp - h)) / (2.0 * h) / 3.0;
        (d1, (vin - vfd).abs())
    });
    let w1 = res.iter().map(|x| x.0).fold(0.0, f64::max);
    let w2 = res.iter().map(|x| x.1).fold(0.0, f64::max);
    let bad = res.iter().filter(|x| x.0 > 1e-12 || x.1 > 1e-9).count();
    mk("G-A6", items.len(), bad, format!("omega(phi(k')) - omega(k) {:.3e}; v_in against the slab band's finite difference {:.3e} (step 1e-5)", w1, w2), "1e-12; 1e-9")
}

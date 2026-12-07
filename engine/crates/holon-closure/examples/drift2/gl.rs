//! The line arm's gates (set `line`): G-RED, G-CONE, G-UNI, G-RK, G-DENSE, G-FLUX, G-K-LINE, G-WALL0, G-PKT0-LINE, G-WRAP-LINE, G-EPS, G-WH,
//! G-WR-WINDOW (stake section 7). Shared helpers for the reads in `rl.rs`: the candidates, the cached front runs, the 3-D referee for the
//! drives the DRIFT-1 `Walker` does not carry, the dense builds.
use super::*;
use holon_closure::drift2::line::*;
use holon_closure::drift2::modes::*;
use holon_closure::drift2::slab::*;
use std::collections::HashMap;
use std::f64::consts::PI;
use std::sync::{Arc, Mutex, OnceLock};

pub fn gates() -> Vec<G> {
    let v: Vec<(&'static str, fn(&Ctx) -> Out)> = vec![
        ("G-EPS", g_eps),
        ("G-RED", g_red),
        ("G-DENSE", g_dense),
        ("G-FLUX", g_flux),
        ("G-UNI", g_uni),
        ("G-RK", g_rk),
        ("G-WH", g_wh),
        ("G-CONE", g_cone),
        ("G-K-LINE", g_k_line),
        ("G-PKT0-LINE", g_pkt0),
        ("G-WRAP-LINE", g_wrap),
        ("G-WR-WINDOW", g_wr_window),
        ("G-WALL0", g_wall0),
    ];
    v.into_iter().map(|(name, run)| G { name, set: "line", run }).collect()
}

// ------------------------------------------------------------------------------------------------------------------------------
// candidates and cached front runs
// ------------------------------------------------------------------------------------------------------------------------------

pub fn any_plant() -> bool {
    (1..=69).any(drift2::plant)
}

/// A front candidate on the drive axis `a = 0` (the line reduction is the same for every axis; the stake reads the fronts on one axis).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Cand {
    Undriven,
    N(f64),
    K(usize, f64),
    G(usize, f64),
    WhA,
    WhB,
    D(usize),
    O(Osite, f64),
    /// S2 with the plain rule, delta start outside the slab (G-CONE)
    S2Out,
}

pub fn cand_name(c: Cand) -> String {
    match c {
        Cand::Undriven => "undriven".into(),
        Cand::N(l) => format!("N lam={}", l),
        Cand::K(r, l) => format!("K_{} lam={}", r, l),
        Cand::G(r, l) => format!("G_{}^flat lam={}", r, l),
        Cand::WhA => "WH-A".into(),
        Cand::WhB => "WH-B".into(),
        Cand::D(m) => format!("D_{} lam={}", m, m - 1),
        Cand::O(o, e) => format!("{:?} eps={}", o, e),
        Cand::S2Out => "S2 outside".into(),
    }
}

/// The range per frame `R_a` of A1 (cells); `None` for N and G (no hard cone).
pub fn cand_range(c: Cand) -> Option<f64> {
    match c {
        Cand::Undriven | Cand::O(_, _) | Cand::S2Out => Some(1.0),
        Cand::K(r, _) => Some((3.0 + 5.0 * r as f64) / 3.0),
        Cand::WhA => Some(7.0 / 6.0),
        Cand::WhB => Some(5.0 / 3.0),
        Cand::D(m) => Some(m as f64),
        Cand::N(_) | Cand::G(_, _) => None,
    }
}

/// The staked slab of the stake (cells) and the start of the outside delta (500 cells from the nearer wall).
pub const SLAB: (usize, usize) = (800, 1440);

pub fn cand_cfg(c: Cand, n: usize, l: usize) -> LineCfg {
    let a = 0;
    match c {
        Cand::Undriven => LineCfg::new(n, a, Ext::None, 0.0),
        Cand::N(lam) => LineCfg::new(n, a, Ext::G(Kind::N, 0), lam),
        Cand::K(r, lam) => {
            let mut cf = LineCfg::new(n, a, Ext::K(r), lam);
            cf.ring_taps = Some(l);
            cf
        }
        Cand::G(r, lam) => LineCfg::new(n, a, Ext::G(Kind::Flat, r), lam),
        Cand::WhA => LineCfg::new(n, a, Ext::WhA, 0.0),
        Cand::WhB => LineCfg::new(n, a, Ext::WhB, 0.0),
        Cand::D(m) => LineCfg::new(n, a, Ext::D(m), (m - 1) as f64),
        Cand::O(o, e) => {
            let mut cf = LineCfg::new(n, a, Ext::None, e);
            cf.osite = o;
            cf
        }
        Cand::S2Out => cfg_s2(n, a, 2 * SLAB.0, 2 * SLAB.1, &WallRule::plain()),
    }
}

pub fn cand_start(c: Cand, n: usize) -> usize {
    match c {
        Cand::S2Out => 2 * (SLAB.0 - 500),
        _ => n / 2,
    }
}

/// Beats at which the fronts are read: 1 (3 frames), 2 (6 frames), 21 (63 frames).
pub const CHECKS: [usize; 3] = [1, 2, 21];

static FRONTS: OnceLock<Mutex<HashMap<String, Arc<FrontRes>>>> = OnceLock::new();

/// The transverse-averaged delta front of a candidate at the staked box and grid (or the development sizes), cached when no plant is set.
pub fn front_of(ctx: &Ctx, c: Cand) -> Arc<FrontRes> {
    let l = ctx.sz.ring;
    let n = 2 * l;
    let beats = (ctx.sz.frames + 2) / 3;
    let mut checks = CHECKS.to_vec();
    checks[2] = beats;
    let key = format!("{}|{}|{}|{}", cand_name(c), n, ctx.sz.grid, beats);
    let cache = FRONTS.get_or_init(|| Mutex::new(HashMap::new()));
    if !any_plant() {
        if let Some(r) = cache.lock().unwrap().get(&key) {
            return r.clone();
        }
    }
    let t0 = Instant::now();
    let sp = holon_closure::drift2::line::RunSpec { cfg: cand_cfg(c, n, l), start: cand_start(c, n), beats, checks, grid: ctx.sz.grid, th: ctx.th };
    let r = Arc::new(front_run(&sp));
    eprintln!("front {} {:.1} s", cand_name(c), t0.elapsed().as_secs_f64());
    if !any_plant() {
        cache.lock().unwrap().insert(key, r.clone());
    }
    r
}

/// The weight at `|x_a|` within half a cell of `r` cells (the half-cell ring of the radial profile at distance `2 r`).
pub fn weight_at(profile: &[f64], c0: usize, r_cells: f64) -> f64 {
    let rad = radial(profile, c0);
    let d = (2.0 * r_cells).round() as usize;
    if d < rad.len() {
        rad[d]
    } else {
        0.0
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-EPS
// ------------------------------------------------------------------------------------------------------------------------------

fn g_eps(_c: &Ctx) -> Out {
    // synthetic profile on 64 half-cells about site 32: weight 10^{-d} at half-cell distance d (both sides share it), so W(r) at r = d/2 is
    // the sum beyond d; the eps-front for eps = 10^{-m} is the smallest r with W(r) < eps.
    let n = 64usize;
    let c0 = 32usize;
    let mut prof = vec![0.0f64; n];
    for y in 0..n {
        let d = (y as i64 - c0 as i64).unsigned_abs() as usize;
        prof[y] = 10f64.powi(-(d as i32)) / if d == 0 { 1.0 } else { 2.0 };
    }
    let mut bad = 0;
    let mut read = 0;
    let mut det = Vec::new();
    for m in [2i32, 5, 9, 12] {
        let eps = 10f64.powi(-m);
        // known: tail beyond d half-cells = sum_{d'>d} 10^{-d'} ~ 1.111 10^{-d-1}; W(d/2) < 10^{-m} first at d = m (1.111e-m > 1e-m at d = m - 1)
        let want = m as f64 / 2.0;
        let got = eps_front(&prof, c0, eps);
        read += 1;
        if got != want {
            bad += 1;
        }
        det.push(format!("eps 1e-{} front {} want {}", m, got, want));
    }
    // the hard front of the same profile truncated at d = 9: 4.5 cells
    let mut p2 = prof.clone();
    for y in 0..n {
        if (y as i64 - c0 as i64).abs() > 9 {
            p2[y] = 0.0;
        }
    }
    let hf = hard_front(&p2, c0);
    read += 1;
    if hf != 4.5 {
        bad += 1;
    }
    det.push(format!("hard front {} want 4.5", hf));
    mk("G-EPS", read, bad, det.join("; "), "exact")
}

// ------------------------------------------------------------------------------------------------------------------------------
// the 3-D referee (G-RED)
// ------------------------------------------------------------------------------------------------------------------------------

/// A direct 3-D walker on `n^3` half-cells (axis 0 fastest, the `Walker` layout), written from the definitions: the conditional shift
/// `psi'(x) = P_+ psi(x - z e) + P_- psi(x + z e)` with `P_+- = (1 +- sigma)/2`, and the extra operators of the drive axis applied line by line
/// in the standard basis. Anchored to DRIFT-1's `Walker` on the undriven walk and on N.
pub struct Ref3 {
    pub n: usize,
    pub u: Vec<C>,
    pub d: Vec<C>,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum RefDrive {
    None,
    N(f64),
    /// ring taps of the line's K_R
    K(usize, f64),
    G(Kind, usize, f64),
    O2(f64),
}

fn proj(a: usize, v: V2, plus: bool) -> V2 {
    let s = m2apply(&sig(a), v);
    let sg = if plus { 1.0 } else { -1.0 };
    [cscale(cadd(v[0], cscale(s[0], sg)), 0.5), cscale(cadd(v[1], cscale(s[1], sg)), 0.5)]
}

impl Ref3 {
    pub fn idx(&self, x: [usize; 3]) -> usize {
        x[0] + self.n * (x[1] + self.n * x[2])
    }

    fn hop(&mut self, ax: usize, z: usize) {
        let n = self.n;
        let mut nu = vec![(0.0, 0.0); n * n * n];
        let mut nd = vec![(0.0, 0.0); n * n * n];
        for i in 0..n * n * n {
            let x = [i % n, (i / n) % n, i / (n * n)];
            let mut xm = x;
            xm[ax] = (x[ax] + n - z) % n;
            let mut xp = x;
            xp[ax] = (x[ax] + z) % n;
            let (im, ip) = (self.idx(xm), self.idx(xp));
            let a = proj(ax, [self.u[im], self.d[im]], true);
            let b = proj(ax, [self.u[ip], self.d[ip]], false);
            nu[i] = cadd(a[0], b[0]);
            nd[i] = cadd(a[1], b[1]);
        }
        self.u = nu;
        self.d = nd;
    }

    /// Apply `f` to every line along `a` (the two components of the line in the standard basis).
    fn lines<F: Fn(&mut Vec<V2>)>(&mut self, a: usize, f: F) {
        let n = self.n;
        for l in 0..n * n {
            let (p, q) = (l % n, l / n);
            let site = |t: usize| -> [usize; 3] {
                match a {
                    0 => [t, p, q],
                    1 => [p, t, q],
                    _ => [p, q, t],
                }
            };
            let mut v: Vec<V2> = (0..n).map(|t| {
                let i = self.idx(site(t));
                [self.u[i], self.d[i]]
            }).collect();
            f(&mut v);
            for t in 0..n {
                let i = self.idx(site(t));
                self.u[i] = v[t][0];
                self.d[i] = v[t][1];
            }
        }
    }

    fn extra(&mut self, a: usize, z: usize, drive: RefDrive) {
        let n = self.n;
        match drive {
            RefDrive::None => {}
            RefDrive::N(lam) => {
                let mats: Vec<M2> = (0..n).map(|j| rot_mat(a, lam * z as f64 * ka_of_index(j, n, false, Fault::NONE) / 2.0)).collect();
                self.lines(a, |v| {
                    // naive DFT, forward e^{-2 pi i j y/n}
                    let mut f = vec![[(0.0, 0.0); 2]; n];
                    for j in 0..n {
                        for y in 0..n {
                            let ph = -2.0 * PI * ((j * y) % n) as f64 / n as f64;
                            let e = (ph.cos(), ph.sin());
                            f[j][0] = cadd(f[j][0], cmul(e, v[y][0]));
                            f[j][1] = cadd(f[j][1], cmul(e, v[y][1]));
                        }
                        f[j] = m2apply(&mats[j], f[j]);
                    }
                    for y in 0..n {
                        let mut s = [(0.0, 0.0); 2];
                        for j in 0..n {
                            let ph = 2.0 * PI * ((j * y) % n) as f64 / n as f64;
                            let e = (ph.cos() / n as f64, ph.sin() / n as f64);
                            s[0] = cadd(s[0], cmul(e, f[j][0]));
                            s[1] = cadd(s[1], cmul(e, f[j][1]));
                        }
                        v[y] = s;
                    }
                });
            }
            RefDrive::K(r, lam) => {
                let beta = lam * z as f64 / 2.0;
                let w = kernel_taps(beta, r, n / 2);
                self.lines(a, |v| {
                    let mut o = vec![[(0.0, 0.0); 2]; n];
                    for (i, wm) in w.iter().enumerate() {
                        let m = i as i64 - r as i64;
                        if 2 * r == n / 2 && i == 0 {
                            continue;
                        }
                        let wq = cconj(w[2 * r - i]);
                        for y in 0..n {
                            let x = (y as i64 + 2 * m).rem_euclid(n as i64) as usize;
                            let pp = proj(a, v[y], true);
                            let qq = proj(a, v[y], false);
                            for c in 0..2 {
                                o[x][c] = cadd(o[x][c], cadd(cmul(*wm, pp[c]), cmul(wq, qq[c])));
                            }
                        }
                    }
                    *v = o;
                });
            }
            RefDrive::G(kind, r, lam) => {
                let beta = lam * z as f64 / 2.0;
                let co = coeffs(kind, r);
                self.lines(a, |v| {
                    let mut term = v.clone();
                    let mut sum = v.clone();
                    for j in 1..400 {
                        // (G sigma_a term)(x), G psi(x) = sum c_n (psi(x + 2n) - psi(x - 2n))/(2i)
                        let st: Vec<V2> = term.iter().map(|t| m2apply(&sig(a), *t)).collect();
                        let mut nx = vec![[(0.0, 0.0); 2]; n];
                        let mut mx = 0.0f64;
                        for x in 0..n {
                            for c in 0..2 {
                                let mut s = (0.0, 0.0);
                                for (i, cn) in co.iter().enumerate() {
                                    let off = 2 * (i + 1);
                                    s = cadd(s, cscale(csub(st[(x + off) % n][c], st[(x + n - off % n) % n][c]), *cn));
                                }
                                // (-i beta/j) (s/(2i)) = -beta s/(2 j)
                                nx[x][c] = cscale(s, -beta / (2.0 * j as f64));
                                mx = mx.max(nx[x][c].0.abs().max(nx[x][c].1.abs()));
                            }
                        }
                        term = nx;
                        for x in 0..n {
                            for c in 0..2 {
                                sum[x][c] = cadd(sum[x][c], term[x][c]);
                            }
                        }
                        if mx < 1e-24 {
                            break;
                        }
                    }
                    *v = sum;
                });
            }
            RefDrive::O2(eps) => {
                self.lines(a, |v| {
                    for y in 0..n {
                        let m = rot_mat(a, eps * (2.0 * PI * (y / 2) as f64 / 32.0).cos());
                        v[y] = m2apply(&m, v[y]);
                    }
                });
            }
        }
    }

    pub fn beat(&mut self, a: usize, drive: RefDrive) {
        let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
        for o in orders {
            for (ax, z) in [(o[0], 1usize), (o[1], 1), (o[2], 2), (o[1], 1), (o[0], 1)] {
                self.hop(ax, z);
                if ax == a {
                    self.extra(a, z, drive);
                }
            }
        }
    }

    pub fn marginal(&self, a: usize) -> Vec<f64> {
        let n = self.n;
        let mut m = vec![0.0f64; n];
        for i in 0..n * n * n {
            let x = [i % n, (i / n) % n, i / (n * n)];
            m[x[a]] += cnorm2(self.u[i]) + cnorm2(self.d[i]);
        }
        m
    }
}

fn walker_from(r: &Ref3, th: usize) -> Walker {
    let mut cells = vec![0.0f64; 4 * r.u.len()];
    for i in 0..r.u.len() {
        cells[4 * i] = r.u[i].0;
        cells[4 * i + 1] = r.u[i].1;
        cells[4 * i + 2] = r.d[i].0;
        cells[4 * i + 3] = r.d[i].1;
    }
    Walker::from_cells(r.n, cells, th, Fault::NONE)
}

fn walker_diff(w: &Walker, r: &Ref3) -> f64 {
    let mut m = 0.0f64;
    for i in 0..r.u.len() {
        m = m.max((w.cells[4 * i] - r.u[i].0).abs()).max((w.cells[4 * i + 1] - r.u[i].1).abs());
        m = m.max((w.cells[4 * i + 2] - r.d[i].0).abs()).max((w.cells[4 * i + 3] - r.d[i].1).abs());
    }
    m
}

fn line_cfg_of(drive: RefDrive, n: usize, a: usize) -> LineCfg {
    match drive {
        RefDrive::None => LineCfg::new(n, a, Ext::None, 0.0),
        RefDrive::N(l) => LineCfg::new(n, a, Ext::G(Kind::N, 0), l),
        RefDrive::K(r, l) => {
            let mut c = LineCfg::new(n, a, Ext::K(r), l);
            c.ring_taps = Some(n / 2);
            c
        }
        RefDrive::G(k, r, l) => LineCfg::new(n, a, Ext::G(k, r), l),
        RefDrive::O2(e) => {
            let mut c = LineCfg::new(n, a, Ext::None, e);
            c.osite = Osite::O2;
            c
        }
    }
}

/// G-RED. (a) plane wave across the transverse axes, a random profile along the line axis, `64^3`, 3 beats: the line walker's weights equal
/// the 3-D referee's transverse-summed weights; (b) the delta start: `Walker` (undriven, N) and the referee (K_4, G_4^flat, O2) against the
/// mean of the `64 x 64` line runs. The referee is checked against `Walker` on the undriven walk and on N first (amplitudes).
fn g_red(c: &Ctx) -> Out {
    let n = 64usize;
    let lam = 0.05;
    let drives = [RefDrive::N(lam), RefDrive::K(4, lam), RefDrive::G(Kind::Flat, 4, lam), RefDrive::O2(lam), RefDrive::None];
    let mut read = 0;
    let mut bad = 0;
    let mut det = Vec::new();
    let mut worst_a = 0.0f64;
    let mut worst_b = 0.0f64;
    let mut worst_anchor = 0.0f64;
    let mut rng = Rng(20261206);
    for a in 0..3usize {
        let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
        let mut kh = [0.0f64; 3];
        kh[b] = 2.0 * PI * 5.0 / n as f64;
        kh[cc] = 2.0 * PI * 53.0 / n as f64;
        // random line profile
        let mut prof: Vec<V2> = (0..n).map(|_| [(rng.next() - 0.5, rng.next() - 0.5), (rng.next() - 0.5, rng.next() - 0.5)]).collect();
        let nr: f64 = prof.iter().map(|v| cnorm2(v[0]) + cnorm2(v[1])).sum::<f64>().sqrt();
        for v in prof.iter_mut() {
            v[0] = cscale(v[0], 1.0 / nr);
            v[1] = cscale(v[1], 1.0 / nr);
        }
        for &dr in &drives {
            // 3-D plane-wave state
            let mut r3 = Ref3 { n, u: vec![(0.0, 0.0); n * n * n], d: vec![(0.0, 0.0); n * n * n] };
            for i in 0..n * n * n {
                let x = [i % n, (i / n) % n, i / (n * n)];
                let ph = kh[b] * x[b] as f64 + kh[cc] * x[cc] as f64;
                let e = (ph.cos() / n as f64, ph.sin() / n as f64);
                r3.u[i] = cmul(e, prof[x[a]][0]);
                r3.d[i] = cmul(e, prof[x[a]][1]);
            }
            let mut wk = if matches!(dr, RefDrive::None | RefDrive::N(_)) { Some(walker_from(&r3, c.th)) } else { None };
            let mut line = Line::new(line_cfg_of(dr, n, a), kh);
            for y in 0..n {
                line.u[y] = prof[y][0];
                line.d[y] = prof[y][1];
            }
            for _ in 0..3 {
                r3.beat(a, dr);
                line.beat();
                if let Some(w) = wk.as_mut() {
                    w.beat(match dr {
                        RefDrive::N(l) => Some((a, l)),
                        _ => None,
                    }, None, false);
                }
            }
            if let Some(w) = &wk {
                let dd = walker_diff(w, &r3);
                worst_anchor = worst_anchor.max(dd);
                read += 1;
                if dd > 1e-12 {
                    bad += 1;
                    det.push(format!("referee vs Walker axis {} {:?}: {:.2e}", a, dr, dd));
                }
            }
            let m3 = r3.marginal(a);
            let mut dmax = 0.0f64;
            for y in 0..n {
                dmax = dmax.max((m3[y] - line.weight(y)).abs());
            }
            worst_a = worst_a.max(dmax);
            read += 1;
            if dmax > 1e-12 {
                bad += 1;
                det.push(format!("(a) axis {} {:?}: {:.2e}", a, dr, dmax));
            }
            // (b) delta start
            let mut mean3 = vec![0.0f64; n];
            for s in 0..2usize {
                let mut r3 = Ref3 { n, u: vec![(0.0, 0.0); n * n * n], d: vec![(0.0, 0.0); n * n * n] };
                let i0 = r3.idx([n / 2, n / 2, n / 2]);
                if s == 0 {
                    r3.u[i0] = (1.0, 0.0);
                } else {
                    r3.d[i0] = (1.0, 0.0);
                }
                let m3 = if matches!(dr, RefDrive::None | RefDrive::N(_)) {
                    let mut w = walker_from(&r3, c.th);
                    for _ in 0..3 {
                        w.beat(match dr {
                            RefDrive::N(l) => Some((a, l)),
                            _ => None,
                        }, None, false);
                    }
                    w.marginals()[a].clone()
                } else {
                    for _ in 0..3 {
                        r3.beat(a, dr);
                    }
                    r3.marginal(a)
                };
                for y in 0..n {
                    mean3[y] += m3[y] / 2.0;
                }
            }
            let sp = holon_closure::drift2::line::RunSpec { cfg: line_cfg_of(dr, n, a), start: n / 2, beats: 3, checks: vec![3], grid: 64, th: c.th };
            let fr = front_run(&sp);
            let mut db = 0.0f64;
            for y in 0..n {
                db = db.max((mean3[y] - fr.profiles[0][y]).abs());
            }
            worst_b = worst_b.max(db);
            read += 1;
            if db > 1e-12 {
                bad += 1;
                det.push(format!("(b) axis {} {:?}: {:.2e}", a, dr, db));
            }
        }
    }
    mk("G-RED", read, bad, format!("referee vs Walker {:.2e}, (a) worst {:.2e}, (b) worst {:.2e} {}", worst_anchor, worst_a, worst_b, det.join("; ")), "1e-12")
}

// ------------------------------------------------------------------------------------------------------------------------------
// dense builds (G-DENSE)
// ------------------------------------------------------------------------------------------------------------------------------

pub type DM = Vec<Vec<C>>;

fn dm_id(m: usize) -> DM {
    (0..m).map(|i| (0..m).map(|j| if i == j { (1.0, 0.0) } else { (0.0, 0.0) }).collect()).collect()
}

fn dm_mul(x: &DM, y: &DM) -> DM {
    let m = x.len();
    let mut o = vec![vec![(0.0, 0.0); m]; m];
    for i in 0..m {
        for k in 0..m {
            let xv = x[i][k];
            if xv.0 == 0.0 && xv.1 == 0.0 {
                continue;
            }
            for j in 0..m {
                o[i][j] = cadd(o[i][j], cmul(xv, y[k][j]));
            }
        }
    }
    o
}

fn dm_maxdiff(x: &DM, y: &DM) -> f64 {
    let mut d = 0.0f64;
    for i in 0..x.len() {
        for j in 0..x.len() {
            d = d.max((x[i][j].0 - y[i][j].0).abs()).max((x[i][j].1 - y[i][j].1).abs());
        }
    }
    d
}

fn dm_unitarity(x: &DM) -> f64 {
    let m = x.len();
    let mut d = 0.0f64;
    for i in 0..m {
        for j in 0..m {
            let mut s = (0.0, 0.0);
            for k in 0..m {
                s = cadd(s, cmul(cconj(x[k][i]), x[k][j]));
            }
            let t = if i == j { 1.0 } else { 0.0 };
            d = d.max((s.0 - t).abs()).max(s.1.abs());
        }
    }
    d
}

/// Index of the standard basis state `(site y, spin s)`: `s n + y`.
fn site_op(n: usize, y: usize, m: &M2) -> Vec<(usize, usize, C)> {
    let mut v = Vec::new();
    for i in 0..2 {
        for j in 0..2 {
            v.push((i * n + y, j * n + y, m[i][j]));
        }
    }
    v
}

/// A matrix from on-site 2x2 blocks per site (`None`: identity).
fn dm_onsite(n: usize, f: &dyn Fn(usize) -> Option<M2>) -> DM {
    let mut o = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
    for y in 0..n {
        let m = f(y).unwrap_or(M2_ID);
        for (i, j, c) in site_op(n, y, &m) {
            o[i][j] = c;
        }
    }
    o
}

/// The matrix of a map of states given in the `sigma_a` sector basis: `(y, sector) -> (y', sector')`, written in the standard basis:
/// `sum |y'> <y| (x) |e_{s'}> <e_s|` with `e_+-` the `sigma_a` eigenvectors.
fn dm_sector_map(n: usize, a: usize, map: &dyn Fn(usize, usize) -> (usize, usize)) -> DM {
    let ev = |s: usize| -> V2 {
        // eigenvectors of sigma_a for +1 (s = 0) and -1 (s = 1)
        let r = std::f64::consts::FRAC_1_SQRT_2;
        match (a, s) {
            (0, 0) => [(r, 0.0), (r, 0.0)],
            (0, _) => [(r, 0.0), (-r, 0.0)],
            (1, 0) => [(r, 0.0), (0.0, r)],
            (1, _) => [(r, 0.0), (0.0, -r)],
            (_, 0) => [(1.0, 0.0), (0.0, 0.0)],
            _ => [(0.0, 0.0), (1.0, 0.0)],
        }
    };
    let mut o = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
    for y in 0..n {
        for s in 0..2 {
            let (y2, s2) = map(y, s);
            let (e1, e0) = (ev(s2), ev(s));
            for i in 0..2 {
                for j in 0..2 {
                    o[i * n + y2][j * n + y] = cadd(o[i * n + y2][j * n + y], cmul(e1[i], cconj(e0[j])));
                }
            }
        }
    }
    o
}

fn plain_map(n: usize, z: usize) -> impl Fn(usize, usize) -> (usize, usize) {
    move |y, s| if s == 0 { ((y + z) % n, 0) } else { ((y + n - z) % n, 1) }
}

/// The matrix of the line walker: columns from basis states, `beats` beats (or one frame with `frame = Some(r)`).
fn line_matrix(cfg: &LineCfg, kh: [f64; 3], frame: Option<usize>, beats: usize) -> DM {
    let n = cfg.n;
    let mut o = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
    for col in 0..2 * n {
        let mut l = Line::new(cfg.clone(), kh);
        l.set_delta(col % n, col / n);
        match frame {
            Some(r) => l.frame(r, false),
            None => {
                for _ in 0..beats {
                    l.beat();
                }
            }
        }
        for y in 0..n {
            o[y][col] = l.u[y];
            o[n + y][col] = l.d[y];
        }
    }
    o
}

/// The sub-step list of frame `r`.
fn frame_seq(r: usize) -> [(usize, usize); 5] {
    let o = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]][r];
    [(o[0], 1), (o[1], 1), (o[2], 2), (o[1], 1), (o[0], 1)]
}

fn g_dense(_c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = Vec::new();
    let n = 32usize; // 16 cells
    let a = 0usize;
    let kh = [0.0, 0.37, -0.71];
    let (x0, x1) = (8usize, 24usize);
    let lam = 0.05;
    // (1) the N slab block: Dense (Jacobi) against its Taylor series, unitary
    let mask = Mask::build(Kind::N, 0, n, x0, x1, 0, true);
    let m = mask.m;
    let cells: Vec<f64> = (0..m).map(|j| mask.chi_sqrt[x0 + 2 * j]).collect();
    let (ga, gb) = generator_block(Kind::N, 0, n / 2, &cells, !drift2::plant(8));
    let dense = mask.dense.as_ref().unwrap();
    let mut dmax = 0.0f64;
    let mut umax = 0.0f64;
    for beta in [lam / 2.0, -lam / 2.0, lam, -lam] {
        let mut ex: DM = vec![vec![(0.0, 0.0); m]; m];
        for j in 0..m {
            let mut e = vec![(0.0, 0.0); m];
            e[j] = (1.0, 0.0);
            let mut v = e.clone();
            dense.apply(&mut v, beta);
            let t = dense_taylor(&ga, &gb, m, &e, beta);
            for i in 0..m {
                dmax = dmax.max((v[i].0 - t[i].0).abs()).max((v[i].1 - t[i].1).abs());
                ex[i][j] = v[i];
            }
        }
        umax = umax.max(dm_unitarity(&ex));
    }
    read += 2;
    if dmax > 1e-13 {
        bad += 1;
    }
    if umax > 1e-13 {
        bad += 1;
    }
    det.push(format!("N block Jacobi vs Taylor {:.2e} (1e-13), unitary {:.2e} (1e-13)", dmax, umax));
    // (2) identity outside the slab, bit for bit: 128 half-cells, slab [40, 88), a state on [100, 124) for one frame
    {
        let nn = 128usize;
        let mk_ = Arc::new(Mask::build(Kind::N, 0, nn, 40, 88, 0, true));
        let mut cf = LineCfg::new(nn, a, Ext::G(Kind::N, 0), lam);
        cf.mask = Some(mk_);
        let mut l1 = Line::new(cf, kh);
        let mut l0 = Line::new(LineCfg::new(nn, a, Ext::None, 0.0), kh);
        let mut rng = Rng(7);
        for y in 100..124 {
            let (u, d) = ((rng.next() - 0.5, rng.next() - 0.5), (rng.next() - 0.5, rng.next() - 0.5));
            l1.u[y] = u;
            l1.d[y] = d;
            l0.u[y] = u;
            l0.d[y] = d;
        }
        l1.frame(0, false);
        l0.frame(0, false);
        let same = (0..nn).all(|y| l1.u[y] == l0.u[y] && l1.d[y] == l0.d[y]);
        read += 1;
        if !same {
            bad += 1;
        }
        det.push(format!("outside bit for bit {}", same));
    }
    // (3) the line's one-frame matrices against the Kronecker build: undriven, N slab, G_4^flat, K_2 (ring taps), O2
    let rot_ons = |ax: usize, phi: f64, lo: usize, hi: usize| -> DM { dm_onsite(n, &|y| if y >= lo && y < hi { Some(rot_mat(ax, phi)) } else { None }) };
    let hop = |z: usize| -> DM { dm_sector_map(n, a, &plain_map(n, z)) };
    // extra of the N slab: per parity, exp(-+ i beta X) on the + / - sectors: from the Taylor series of the Hermitian block
    let (ha, hb) = generator_block(Kind::N, 0, n / 2, &cells, true);
    let ext_nslab = |z: usize| -> DM {
        let beta = lam * z as f64 / 2.0;
        let ep = |sg: f64| -> DM {
            let mut e = vec![vec![(0.0, 0.0); m]; m];
            for j in 0..m {
                let mut v = vec![(0.0, 0.0); m];
                v[j] = (1.0, 0.0);
                let t = dense_taylor(&ha, &hb, m, &v, sg * beta);
                for i in 0..m {
                    e[i][j] = t[i];
                }
            }
            e
        };
        let (epl, emi) = (ep(1.0), ep(-1.0));
        // in the sector basis: (x0 + 2i + par, +) <- (x0 + 2j + par, +) with epl[i][j], the same for - with emi
        let pr = |s: usize| -> M2 {
            let p = proj(a, [(1.0, 0.0), (0.0, 0.0)], s == 0);
            let q = proj(a, [(0.0, 0.0), (1.0, 0.0)], s == 0);
            [[p[0], q[0]], [p[1], q[1]]]
        };
        let (pp, pm) = (pr(0), pr(1));
        let mut o = dm_id(2 * n);
        for y in x0..x1 {
            for i in 0..2 {
                o[i * n + y][i * n + y] = (0.0, 0.0);
            }
        }
        for par in 0..2 {
            for i in 0..m {
                for j in 0..m {
                    let (yi, yj) = (x0 + 2 * i + par, x0 + 2 * j + par);
                    for s1 in 0..2 {
                        for s2 in 0..2 {
                            let c = cadd(cmul(epl[i][j], pp[s1][s2]), cmul(emi[i][j], pm[s1][s2]));
                            o[s1 * n + yi][s2 * n + yj] = cadd(o[s1 * n + yi][s2 * n + yj], c);
                        }
                    }
                }
            }
        }
        o
    };
    // the free generator G_4^flat on the ring: exp(-i beta G sigma_a) from the Taylor series of the 2n x 2n matrix
    let gco = coeffs(Kind::Flat, 4);
    let gmat: DM = {
        let mut g = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
        let s = sig(a);
        for x in 0..n {
            for (i, cn) in gco.iter().enumerate() {
                let off = 2 * (i + 1);
                for (yy, sgn) in [((x + off) % n, 1.0), ((x + n - off % n) % n, -1.0)] {
                    // (G psi)(x) += sgn c psi(yy)/(2i) = -i sgn c/2 psi(yy)
                    let f = (0.0, -sgn * cn / 2.0);
                    for p in 0..2 {
                        for q in 0..2 {
                            g[p * n + x][q * n + yy] = cadd(g[p * n + x][q * n + yy], cmul(f, s[p][q]));
                        }
                    }
                }
            }
        }
        g
    };
    let expm = |h: &DM, beta: f64| -> DM {
        // exp(-i beta h) by the Taylor series
        let mm = h.len();
        let mut sum = dm_id(mm);
        let mut term = dm_id(mm);
        for j in 1..200 {
            let t = dm_mul(h, &term);
            term = t.iter().map(|r| r.iter().map(|c| cmul((0.0, -beta / j as f64), *c)).collect()).collect();
            let mx = term.iter().flat_map(|r| r.iter()).map(|c| c.0.abs().max(c.1.abs())).fold(0.0, f64::max);
            for i in 0..mm {
                for k in 0..mm {
                    sum[i][k] = cadd(sum[i][k], term[i][k]);
                }
            }
            if mx < 1e-22 {
                break;
            }
        }
        sum
    };
    let ktaps = |z: usize| -> DM {
        let beta = lam * z as f64 / 2.0;
        let w = kernel_taps(beta, 2, n / 2);
        let mut o = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
        for (i, wm) in w.iter().enumerate() {
            let mm = i as i64 - 2;
            let wq = cconj(w[4 - i]);
            for y in 0..n {
                let x = (y as i64 + 2 * mm).rem_euclid(n as i64) as usize;
                for (sv, wv) in [(0usize, *wm), (1usize, wq)] {
                    let pr = |col: usize| proj(a, if col == 0 { [(1.0, 0.0), (0.0, 0.0)] } else { [(0.0, 0.0), (1.0, 0.0)] }, sv == 0);
                    for col in 0..2 {
                        let p = pr(col);
                        for row in 0..2 {
                            o[row * n + x][col * n + y] = cadd(o[row * n + x][col * n + y], cmul(wv, p[row]));
                        }
                    }
                }
            }
        }
        o
    };
    let o2 = dm_onsite(n, &|y| Some(rot_mat(a, lam * (2.0 * PI * (y / 2) as f64 / 32.0).cos())));
    let mut cfgs: Vec<(&str, LineCfg, Box<dyn Fn(usize) -> DM + '_>)> = Vec::new();
    cfgs.push(("undriven", LineCfg::new(n, a, Ext::None, 0.0), Box::new(|_| dm_id(2 * n))));
    {
        let mut cf = LineCfg::new(n, a, Ext::G(Kind::N, 0), lam);
        cf.mask = Some(Arc::new(Mask::build(Kind::N, 0, n, x0, x1, 0, true)));
        cfgs.push(("N slab", cf, Box::new(ext_nslab)));
    }
    {
        let g2 = gmat.clone();
        cfgs.push(("G_4^flat", LineCfg::new(n, a, Ext::G(Kind::Flat, 4), lam), Box::new(move |z| expm(&g2, lam * z as f64 / 2.0))));
    }
    {
        let mut cf = LineCfg::new(n, a, Ext::K(2), lam);
        cf.ring_taps = Some(n / 2);
        cfgs.push(("K_2", cf, Box::new(ktaps)));
    }
    {
        let mut cf = LineCfg::new(n, a, Ext::None, lam);
        cf.osite = Osite::O2;
        let o2c = o2.clone();
        cfgs.push(("O2", cf, Box::new(move |_| o2c.clone())));
    }
    for (name, cf, ext) in &cfgs {
        for r in 0..3 {
            let lm = line_matrix(cf, kh, Some(r), 1);
            let mut dmx = dm_id(2 * n);
            for (ax, z) in frame_seq(r) {
                let step = if ax == a { dm_mul(&ext(z), &hop(z)) } else { rot_ons(ax, z as f64 * kh[ax], 0, n) };
                dmx = dm_mul(&step, &dmx);
            }
            let dd = dm_maxdiff(&lm, &dmx);
            let uu = dm_unitarity(&lm);
            let unit_needed = *name != "K_2";
            read += 1;
            if dd > 1e-12 || (unit_needed && uu > 1e-13) {
                bad += 1;
                det.push(format!("{} frame {}: dense {:.2e} unitary {:.2e}", name, r, dd, uu));
            } else if r == 0 {
                det.push(format!("{} dense {:.1e} unitary {:.1e}", name, dd, uu));
            }
        }
    }
    // (4) S2, S2T, WH-A, WH-B: one beat (S2T one tick) from an explicit loop over the states
    let s2map = |z: usize| -> DM {
        dm_sector_map(n, a, &move |y, s| {
            // PLAIN rule from the stake's text: h = 2 in the slab; entry (x0 + j, -) -> (x0 + z + j, +); exit (x1 - z + j, +) -> (x1 - 2z + j, -)
            if s == 1 && y >= x0 && y < x0 + z {
                return (x0 + z + (y - x0), 0);
            }
            if s == 0 && y >= x1 - z && y < x1 {
                return (x1 - 2 * z + (y - (x1 - z)), 1);
            }
            let h = if y >= x0 && y < x1 { 2 } else { 1 };
            if s == 0 {
                ((y + z * h) % n, 0)
            } else {
                ((y + n - (z * h) % n) % n, 1)
            }
        })
    };
    let reflmap = |z: usize| -> DM {
        dm_sector_map(n, a, &move |y, s| {
            if y < x0 || y >= x1 {
                return (y, s);
            }
            if s == 0 {
                if y + z < x1 {
                    (y + z, 0)
                } else {
                    (2 * x1 - 1 - (y + z), 1)
                }
            } else if y >= x0 + z {
                (y - z, 1)
            } else {
                (2 * x0 + z - 1 - y, 0)
            }
        })
    };
    let beat_of = |hopf: &dyn Fn(usize) -> DM, extra: &dyn Fn(usize) -> Option<DM>, lo: usize, hi: usize| -> DM {
        let mut dmx = dm_id(2 * n);
        for r in 0..3 {
            for (ax, z) in frame_seq(r) {
                let step = if ax == a {
                    let h = hopf(z);
                    match extra(z) {
                        Some(e) => dm_mul(&e, &h),
                        None => h,
                    }
                } else {
                    rot_ons(ax, z as f64 * kh[ax], lo, hi)
                };
                dmx = dm_mul(&step, &dmx);
            }
        }
        dmx
    };
    let wh1 = dm_sector_map(n, a, &plain_map(n, 1));
    let full = beat_of(&hop, &|_| None, 0, n);
    let cases: Vec<(&str, LineCfg, DM)> = vec![
        ("S2", cfg_s2(n, a, x0, x1, &WallRule::plain()), beat_of(&s2map, &|_| None, 0, n)),
        ("S2T", cfg_s2t(n, a, x0, x1), dm_mul(&beat_of(&reflmap, &|_| None, x0, x1), &full)),
        ("WH-A", LineCfg::new(n, a, Ext::WhA, 0.0), beat_of(&hop, &|z| if z == 2 { Some(wh1.clone()) } else { None }, 0, n)),
        ("WH-B", LineCfg::new(n, a, Ext::WhB, 0.0), beat_of(&hop, &|z| if z == 1 { Some(wh1.clone()) } else { None }, 0, n)),
    ];
    for (name, cf, dmx) in &cases {
        let lm = line_matrix(cf, kh, None, 1);
        let dd = dm_maxdiff(&lm, dmx);
        let uu = dm_unitarity(&lm);
        read += 1;
        if dd > 1e-12 || uu > 1e-13 {
            bad += 1;
        }
        det.push(format!("{} beat dense {:.1e} unitary {:.1e}", name, dd, uu));
    }
    mk("G-DENSE", read, bad, det.join("; "), "1e-12 dense, 1e-13 unitary and block")
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-FLUX
// ------------------------------------------------------------------------------------------------------------------------------

fn g_flux(_c: &Ctx) -> Out {
    let mut rng = Rng(424242);
    let w = 64usize;
    let mut bad = 0;
    let mut read = 0;
    let mut worst = 0i64;
    for _ in 0..10000 {
        let mut p: Vec<usize> = (0..w).collect();
        for _ in 0..40 {
            let y = (rng.next() * w as f64) as usize % w;
            let d = 1 + (rng.next() * 4.0) as usize % 4;
            if y + d < w {
                p.swap(y, y + d);
            }
        }
        // F(x) = #{y <= x : p(y) > x} - #{y > x : p(y) <= x}
        let mut fs = Vec::with_capacity(w - 1);
        for x in 0..w - 1 {
            let mut f = 0i64;
            for y in 0..w {
                if y <= x && p[y] > x {
                    f += 1;
                }
                if y > x && p[y] <= x {
                    f -= 1;
                }
            }
            fs.push(f);
        }
        let (mn, mx) = (*fs.iter().min().unwrap(), *fs.iter().max().unwrap());
        worst = worst.max(mx - mn).max(mx.abs());
        read += 1;
        if mn != mx || mx != 0 {
            bad += 1;
        }
    }
    // the naive position-dependent shift (no wall rule): not injective, the norm changes at the wall
    let n = 512usize;
    let (x0, x1) = (128usize, 384usize);
    let mut naive_bad = 0;
    let mut dn_naive = 0.0f64;
    for z in 1..=2usize {
        let p = Perm { n, img: s2_base(n, x0, x1, z) };
        read += 1;
        if p.is_bijection() {
            naive_bad += 1;
        }
    }
    let mut cf = LineCfg::new(n, 0, Ext::None, 0.0);
    cf.maps = Some([Arc::new(Perm { n, img: s2_base(n, x0, x1, 1) }), Arc::new(Perm { n, img: s2_base(n, x0, x1, 2) })]);
    let rnd_state = |l: &mut Line, seed: u64| {
        let mut r = Rng(seed);
        let mut t = 0.0;
        for y in 0..l.n {
            l.u[y] = (r.next() - 0.5, r.next() - 0.5);
            l.d[y] = (r.next() - 0.5, r.next() - 0.5);
            t += l.weight(y);
        }
        for y in 0..l.n {
            l.u[y] = cscale(l.u[y], 1.0 / t.sqrt());
            l.d[y] = cscale(l.d[y], 1.0 / t.sqrt());
        }
    };
    {
        let mut l = Line::new(cf, [0.0, 0.3, 0.2]);
        rnd_state(&mut l, 99);
        l.beat();
        dn_naive = dn_naive.max((l.norm() - 1.0).abs());
        read += 1;
        if dn_naive <= 1e-3 {
            naive_bad += 1;
        }
    }
    bad += naive_bad;
    // the walker's S2 slab hop (plain rule) keeps the norm: the map it applies is a bijection (plant 12 replaces it by the naive shift)
    let mut l = Line::new(cfg_s2(n, 0, x0, x1, &WallRule::plain()), [0.0, 0.3, 0.2]);
    rnd_state(&mut l, 99);
    l.beat();
    let dn_s2 = (l.norm() - 1.0).abs();
    read += 1;
    if dn_s2 > 1e-13 {
        bad += 1;
    }
    mk(
        "G-FLUX",
        read,
        bad,
        format!("10^4 random bijections (window 64, swaps of reach 4): F constant and 0, worst spread {}; naive shift injective-free {} norm change {:.3e} (> 1e-3); S2 plain-rule hop norm change {:.1e} (1e-13)", worst, naive_bad == 0, dn_naive, dn_s2),
        "exact; naive > 1e-3",
    )
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-UNI
// ------------------------------------------------------------------------------------------------------------------------------

/// The line's norm after one beat (3 frames) from a delta at the centre, the mean over four transverse momenta and both spins.
fn norm_3frames(cfg: &LineCfg) -> f64 {
    let n = cfg.n;
    let mut s = 0.0;
    let khs = [[0.0, 0.0, 0.0], [0.0, 0.7, -1.3], [0.0, 2.1, 0.4], [0.0, -2.9, 1.7]];
    for kh in khs {
        for sp in 0..2 {
            let mut l = Line::new(cfg.clone(), kh);
            l.set_delta(n / 2, sp);
            l.beat();
            s += l.norm();
        }
    }
    s / 8.0
}

/// The exact per-mode product of K_R's factors over one beat, mean over the ring's momenta: `mean_j prod_s |t_s(k_j)|^2`, `t` from the ring
/// taps the line uses, `k_j = 4 pi j/n`.
pub fn k_norm_exact(r: usize, lam: f64, l: usize) -> f64 {
    let n = 2 * l;
    let taps: Vec<Vec<C>> = (1..=2).map(|z| kernel_taps(lam * z as f64 / 2.0, r, l)).collect();
    let skip = 2 * r == l;
    let mut s = 0.0;
    for j in 0..n {
        let k = 4.0 * PI * j as f64 / n as f64;
        let mut p = 1.0;
        for &(_, zf) in SUBS.iter().filter(|x| x.0 == 0) {
            let w = &taps[zf as usize - 1];
            let mut t = (0.0, 0.0);
            for (i, wn) in w.iter().enumerate() {
                if skip && i == 0 {
                    continue;
                }
                let m = i as f64 - r as f64;
                t = cadd(t, cmul(*wn, ((m * k).cos(), -(m * k).sin())));
            }
            p *= cnorm2(t);
        }
        s += p;
    }
    s / n as f64
}

fn g_uni(c: &Ctx) -> Out {
    let l = c.sz.ring;
    let n = 2 * l;
    let mut read = 0;
    let mut bad = 0;
    let mut worst = 0.0f64;
    let mut det = Vec::new();
    let mut check = |name: String, dev: f64, bar: f64, read: &mut usize, bad: &mut usize, det: &mut Vec<String>| {
        *read += 1;
        if dev > bar {
            *bad += 1;
            det.push(format!("{} {:.2e}", name, dev));
        }
    };
    for &lam in &LADDER {
        for r in [2usize, 4, 8] {
            let d = (norm_3frames(&LineCfg::new(n, 0, Ext::G(Kind::Flat, r), lam)) - 1.0).abs();
            worst = worst.max(d);
            check(format!("G_{}^flat {}", r, lam), d, 1e-12, &mut read, &mut bad, &mut det);
        }
        let d = (norm_3frames(&LineCfg::new(n, 0, Ext::G(Kind::N, 0), lam)) - 1.0).abs();
        worst = worst.max(d);
        check(format!("N {}", lam), d, 1e-12, &mut read, &mut bad, &mut det);
        for o in [Osite::O1, Osite::O2, Osite::O3, Osite::O4] {
            let d = (norm_3frames(&cand_cfg(Cand::O(o, lam), n, l)) - 1.0).abs();
            worst = worst.max(d);
            check(format!("{:?} {}", o, lam), d, 1e-12, &mut read, &mut bad, &mut det);
        }
    }
    for m in [2usize, 3] {
        let d = (norm_3frames(&cand_cfg(Cand::D(m), n, l)) - 1.0).abs();
        worst = worst.max(d);
        check(format!("D_{}", m), d, 1e-12, &mut read, &mut bad, &mut det);
    }
    // slab-N at the staked slab (confined generator, sharp wall)
    let mask = mask_n(0, n);
    for &lam in &LADDER {
        let mut cf = LineCfg::new(n, 0, Ext::G(Kind::N, 0), lam);
        cf.mask = Some(mask.clone());
        let mut s = 0.0;
        for (kh, start) in [([0.0, 0.5, -0.2], 2 * SLAB.0 + 4), ([0.0, 1.1, 2.0], 2 * 1120), ([0.0, -0.4, 0.9], 2 * SLAB.1 - 3)] {
            for sp in 0..2 {
                let mut ln = Line::new(cf.clone(), kh);
                ln.set_delta(start, sp);
                ln.beat();
                s += (ln.norm() - 1.0).abs();
            }
        }
        worst = worst.max(s / 6.0);
        check(format!("slab-N {}", lam), s / 6.0, 1e-12, &mut read, &mut bad, &mut det);
    }
    // K_R: the line's norm against the exact per-mode product
    let mut worst_k = 0.0f64;
    for &lam in &LADDER {
        for r in [1usize, 2, 4, 8] {
            let ln = norm_3frames(&cand_cfg(Cand::K(r, lam), n, l));
            let ex = k_norm_exact(r, lam, l);
            let d = (ln - ex).abs();
            worst_k = worst_k.max(d);
            check(format!("K_{} {} line {:.15} exact {:.15}", r, lam, ln, ex), d, 1e-12, &mut read, &mut bad, &mut det);
        }
    }
    mk("G-UNI", read, bad, format!("unitary candidates worst |norm - 1| {:.2e}; K_R worst |norm - prod| {:.2e} {}", worst, worst_k, det.join("; ")), "1e-12")
}

static MASKS: OnceLock<Mutex<HashMap<(usize, usize, usize, usize), Arc<Mask>>>> = OnceLock::new();

/// The N mask of the staked slab with a ramp of `w` cells (cached; the Jacobi decomposition of the 640-cell block is the costly part). Under a
/// plant it is rebuilt (plant 8 changes the block).
pub fn mask_n(w: usize, n: usize) -> Arc<Mask> {
    mask_of(Kind::N, 0, w, n)
}

pub fn mask_of(kind: Kind, r: usize, w: usize, n: usize) -> Arc<Mask> {
    let kk = match kind {
        Kind::N => 0,
        Kind::Flat => 1,
        Kind::Rect => 2,
        Kind::Fej => 3,
    };
    let key = (kk, r, w, n);
    let cache = MASKS.get_or_init(|| Mutex::new(HashMap::new()));
    if !any_plant() {
        if let Some(m) = cache.lock().unwrap().get(&key) {
            return m.clone();
        }
    }
    let t0 = Instant::now();
    let m = Arc::new(Mask::build(kind, r, n, 2 * SLAB.0, 2 * SLAB.1, w, true));
    eprintln!("mask {:?} {} w {} {:.1} s", kind, r, w, t0.elapsed().as_secs_f64());
    if !any_plant() {
        cache.lock().unwrap().insert(key, m.clone());
    }
    m
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-RK
// ------------------------------------------------------------------------------------------------------------------------------

fn g_rk(c: &Ctx) -> Out {
    let l = c.sz.ring;
    let n = 2 * l;
    let mut worst = 0.0f64;
    let mut read = 0;
    for &lam in &[0.05, 0.0125] {
        let mut ck = LineCfg::new(n, 0, Ext::K(l / 2), lam);
        ck.ring_taps = Some(l);
        let cn = LineCfg::new(n, 0, Ext::G(Kind::N, 0), lam);
        for kh in [[0.0, 0.3, -1.2], [0.0, 2.2, 0.9]] {
            let mut a = Line::new(ck.clone(), kh);
            let mut b = Line::new(cn.clone(), kh);
            a.set_delta(n / 2, 0);
            b.set_delta(n / 2, 0);
            a.beat();
            b.beat();
            for y in 0..n {
                worst = worst.max((a.weight(y) - b.weight(y)).abs());
            }
            read += 1;
        }
    }
    let ok = worst <= 1e-12;
    mk("G-RK", read, if ok { 0 } else { 1 }, format!("K_{{L/2}} ring taps vs N, one beat, max weight difference {:.2e}", worst), "1e-12")
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-WH
// ------------------------------------------------------------------------------------------------------------------------------

/// The line walker's one-beat map of the plane wave at half-cell momentum `kh` (all three axes), as a 2x2 matrix in the standard basis.
pub fn line_plane_map(cfg: &LineCfg, kh: [f64; 3]) -> M2 {
    let n = cfg.n;
    let a = cfg.a;
    let mut m = M2_ZERO;
    for s in 0..2 {
        let mut l = Line::new(cfg.clone(), kh);
        for y in 0..n {
            let ph = kh[a] * y as f64;
            let e = (ph.cos(), ph.sin());
            l.u[y] = if s == 0 { e } else { (0.0, 0.0) };
            l.d[y] = if s == 1 { e } else { (0.0, 0.0) };
        }
        l.beat();
        // read at site 0: the eigen-amplitude of the plane wave
        let y = 0;
        m[0][s] = l.u[y];
        m[1][s] = l.d[y];
    }
    m
}

fn g_wh(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = Vec::new();
    let l = c.sz.ring;
    let n = 2 * l;
    for (cand, ext, ra) in [(Cand::WhA, Ext::WhA, 7.0 / 6.0), (Cand::WhB, Ext::WhB, 5.0 / 3.0)] {
        // norm after 3 frames
        let dn = (norm_3frames(&cand_cfg(cand, n, l)) - 1.0).abs();
        read += 1;
        if dn > 1e-12 {
            bad += 1;
        }
        // delta start, N = 63 and N = 6
        let fr = front_of(c, cand);
        let c0 = cand_start(cand, n);
        let nf = (fr.profiles.len(), 3 * ((c.sz.frames + 2) / 3));
        let beyond = tail_beyond(&fr.profiles[2], c0, nf.1 as f64 * ra);
        let at6 = weight_at(&fr.profiles[1], c0, 6.0 * ra);
        read += 2;
        if beyond != 0.0 {
            bad += 1;
        }
        if !(at6 > 1e-12) {
            bad += 1;
        }
        // the axis wave: |v_a| = R_a, fold sign of E = 3 R_a k_a
        let mut ax_dev = 0.0f64;
        let mut sign_bad = 0;
        let mut neg = 0;
        for ka in [0.3, PI / 4.0, PI / 2.0, 3.0 * PI / 4.0] {
            let e = 3.0 * ra * ka;
            if (e.rem_euclid(PI)).min(PI - e.rem_euclid(PI)) < 1e-4 {
                continue;
            }
            let s = if e.rem_euclid(2.0 * PI) < PI { 1.0 } else { -1.0 };
            let v = v_ext(ext, 0, 0.0, [ka, 0.0, 0.0]).unwrap();
            ax_dev = ax_dev.max((v.abs() - ra).abs());
            if v.signum() != s {
                sign_bad += 1;
            }
            if v < 0.0 {
                neg += 1;
            }
            read += 1;
        }
        if ax_dev > 1e-9 || sign_bad > 0 {
            bad += 1;
        }
        // the symbol against the line walker's plane-wave map
        let mut sym_dev = 0.0f64;
        for (j, kb, kc) in [(3usize, 0.4, -1.1), (517, 2.0, 0.3), (1900, -0.8, 2.6)] {
            let kh = [2.0 * PI * j as f64 / n as f64, kb / 2.0, kc / 2.0];
            let k = [2.0 * kh[0], kb, kc];
            let (u, _) = symbol(ext, 0, 0.0, k);
            let m = line_plane_map(&cand_cfg(cand, n, l), kh);
            for i in 0..2 {
                for jj in 0..2 {
                    sym_dev = sym_dev.max((u[i][jj].0 - m[i][jj].0).abs()).max((u[i][jj].1 - m[i][jj].1).abs());
                }
            }
            read += 1;
        }
        if sym_dev > 1e-12 {
            bad += 1;
        }
        // zone sup over 1e5 random k (seed fixed) and the 32^3 lattice (and the axis wave)
        let sup = zone_sup(ext, 0, 0.0, 32, 100_000, 4096, SUP_SEED, c.th);
        read += 1;
        // the stake: over 1e5 random k and the lattice (the axis-wave scan is printed beside it, not barred)
        let sup_lr = sup.lattice.max(sup.random);
        if sup_lr > ra * (1.0 + 1e-12) {
            bad += 1;
        }
        det.push(format!(
            "{}: norm dev {:.1e}; beyond {:.1} cells {:e}; weight at {:.2} cells (N=6) {:.3e}; axis |v|-R_a {:.1e} sign mismatches {} negatives {}; symbol vs line {:.1e}; zone sup lattice {:.15} random {:.15} axis-wave {:.15} (R_a {:.15})",
            cand_name(cand),
            dn,
            nf.1 as f64 * ra,
            beyond,
            6.0 * ra,
            at6,
            ax_dev,
            sign_bad,
            neg,
            sym_dev,
            sup.lattice,
            sup.random,
            sup.axis,
            ra
        ));
    }
    mk("G-WH", read, bad, det.join("; "), "norm 1e-12, beyond 0.0, at 6 R_a > 1e-12, |v_a| 1e-9, symbol 1e-12, sup R_a (1 + 1e-12)")
}

pub const SUP_SEED: u64 = 0xD21F72;

// ------------------------------------------------------------------------------------------------------------------------------
// G-CONE
// ------------------------------------------------------------------------------------------------------------------------------

pub fn cone_cands() -> Vec<Cand> {
    let mut v = vec![Cand::Undriven];
    for &lam in &LADDER {
        for r in [1usize, 2, 4, 8] {
            v.push(Cand::K(r, lam));
        }
    }
    v.push(Cand::WhA);
    v.push(Cand::WhB);
    v.push(Cand::D(2));
    v.push(Cand::D(3));
    for &e in &LADDER {
        for o in [Osite::O1, Osite::O2, Osite::O3, Osite::O4] {
            v.push(Cand::O(o, e));
        }
    }
    v.push(Cand::S2Out);
    v
}

fn g_cone(c: &Ctx) -> Out {
    let n = 2 * c.sz.ring;
    let nf = 3 * ((c.sz.frames + 2) / 3);
    let mut read = 0;
    let mut bad = 0;
    let mut det = Vec::new();
    // under a plant only the candidates the plant touches are run (5: K_R; 16: O2); the others are the cached runs
    let cands: Vec<Cand> = if drift2::plant(5) {
        cone_cands().into_iter().filter(|c| matches!(c, Cand::K(_, _))).collect()
    } else if drift2::plant(16) {
        cone_cands().into_iter().filter(|c| matches!(c, Cand::O(Osite::O2, _))).collect()
    } else {
        cone_cands()
    };
    for cand in cands {
        let ra = cand_range(cand).unwrap();
        let fr = front_of(c, cand);
        let c0 = cand_start(cand, n);
        let beyond = tail_beyond(&fr.profiles[2], c0, nf as f64 * ra);
        let at3 = weight_at(&fr.profiles[0], c0, 3.0 * ra);
        read += 1;
        // amendment 3, A3-1: for K_R the weight at 3 R_a at N = 3 is above 0.0 (the stake's attained front); every other candidate
        // keeps above 1e-12
        let floor = if matches!(cand, Cand::K(_, _)) { 0.0 } else { 1e-12 };
        let ok = beyond == 0.0 && at3 > floor;
        if let Cand::K(r, lam) = cand {
            // record, not a gate (A3-1): the weight over the square of the product of the five extreme infinite-row taps
            // sin(pi beta)/(pi (R - beta)), four at beta = lambda/2 and one at beta = lambda
            let tap = |b: f64| (PI * b).sin() / (PI * (r as f64 - b));
            let prod = tap(lam / 2.0).powi(4) * tap(lam);
            println!("RECORD G-CONE K_R ratio (not gated, A3-1) {}: at {} = {:e}, five-tap product squared {:e}, ratio {:.6}", cand_name(cand), 3.0 * ra, at3, prod * prod, at3 / (prod * prod));
        }
        if !ok {
            bad += 1;
            det.push(format!("{}: beyond {} = {:e}, at {} = {:e}", cand_name(cand), nf as f64 * ra, beyond, 3.0 * ra, at3));
        }
    }
    mk("G-CONE", read, bad, det.join("; "), "beyond N R_a exactly 0.0; at 3 R_a (N = 3) above 0.0 for K_R (amendment 3, A3-1), above 1e-12 for the others")
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-K-LINE
// ------------------------------------------------------------------------------------------------------------------------------

fn spectrum_full(l: &Line) -> Vec<f64> {
    let n = l.n;
    let tw = twiddles(n);
    let (mut ur, mut ui): (Vec<f64>, Vec<f64>) = (l.u.iter().map(|c| c.0).collect(), l.u.iter().map(|c| c.1).collect());
    let (mut dr, mut di): (Vec<f64>, Vec<f64>) = (l.d.iter().map(|c| c.0).collect(), l.d.iter().map(|c| c.1).collect());
    fft(&mut ur, &mut ui, &tw, false);
    fft(&mut dr, &mut di, &tw, false);
    (0..n).map(|j| (ur[j] * ur[j] + ui[j] * ui[j] + dr[j] * dr[j] + di[j] * di[j]) / n as f64).collect()
}

fn g_k_line(c: &Ctx) -> Out {
    let l = c.sz.ring;
    let n = 2 * l;
    let mut worst = 0.0f64;
    let mut read = 0;
    let pp = packet_patterns(c);
    for r in [4usize, 8] {
        let mut cf = LineCfg::new(n, 0, Ext::G(Kind::Flat, r), 0.05);
        cf.mask = Some(Arc::new(Mask::build(Kind::Flat, r, n, 0, n, 0, true)));
        let k0 = c.pats[pp[0].1].k;
        let kh = [0.0, k0[1] / 2.0, k0[2] / 2.0];
        let mut ln = Line::new(cf, kh);
        let (u, d) = packet_line(n, 0, k0, k0[0], 1.0, 2.0 * PI / 256.0, l, 2.0 * 600.0);
        set_state(&mut ln, &u, &d);
        let s0 = spectrum_full(&ln);
        for _ in 0..64 {
            ln.beat();
        }
        let s1 = spectrum_full(&ln);
        for j in 0..n {
            worst = worst.max((s0[j] - s1[j]).abs());
        }
        read += 1;
        // a random state on the whole ring as well: the seam is reached (the packet never touches cell 0)
        let mut rng = Rng(31337 + r as u64);
        let mut t = 0.0;
        for y in 0..n {
            ln.u[y] = (rng.next() - 0.5, rng.next() - 0.5);
            ln.d[y] = (rng.next() - 0.5, rng.next() - 0.5);
            t += ln.weight(y);
        }
        for y in 0..n {
            ln.u[y] = cscale(ln.u[y], 1.0 / t.sqrt());
            ln.d[y] = cscale(ln.d[y], 1.0 / t.sqrt());
        }
        let s0 = spectrum_full(&ln);
        for _ in 0..64 {
            ln.beat();
        }
        let s1 = spectrum_full(&ln);
        for j in 0..n {
            worst = worst.max((s0[j] - s1[j]).abs());
        }
        read += 1;
    }
    mk("G-K-LINE", read, if worst <= 1e-11 { 0 } else { 1 }, format!("slab = whole row (G_4^flat, G_8^flat, lam 0.05; a packet and a random state on the whole ring), 64 beats, max change of |psi(k)|^2 {:.2e}", worst), "1e-11")
}

// ------------------------------------------------------------------------------------------------------------------------------
// packets: G-PKT0-LINE, G-WRAP-LINE, G-WR-WINDOW, G-WALL0
// ------------------------------------------------------------------------------------------------------------------------------

pub const SIGMA_K: f64 = 2.0 * PI / 256.0;

/// The packet's momentum weights and band velocities along `a` (the weights of `packet_line`).
pub fn packet_mean_v(k0: [f64; 3], a: usize, l: usize) -> f64 {
    let step = 2.0 * PI / l as f64;
    let reach = SIGMA_K * (2.0 * (1.0f64 / 4e-18).ln()).sqrt();
    let kc0 = k0[a];
    let (jlo, jhi) = (((kc0 - reach) / step).floor() as i64, ((kc0 + reach) / step).ceil() as i64);
    let (mut s, mut t) = (0.0, 0.0);
    for j in jlo..=jhi {
        let k = j as f64 * step;
        let w = (-(k - kc0).powi(2) / (2.0 * SIGMA_K * SIGMA_K)).exp();
        if w >= 4e-18 {
            let mut kk = k0;
            kk[a] = k;
            s += w * omega_grad(kk).1[a] / 3.0;
            t += w;
        }
    }
    s / t
}

fn g_pkt0(c: &Ctx) -> Out {
    let l = c.sz.ring;
    let n = 2 * l;
    let nc = 64usize;
    let mut worst = 0.0f64;
    let mut read = 0;
    for (_, pi) in packet_patterns(c) {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
            let mut kh = [0.0f64; 3];
            kh[b] = k0[b] / 2.0;
            kh[cc] = k0[cc] / 2.0;
            let mut ln = Line::new(LineCfg::new(n, a, Ext::None, 0.0), kh);
            let start = 2.0 * 1024.0;
            let (u, d) = packet_line(n, a, k0, k0[a], 1.0, SIGMA_K, l, start);
            set_state(&mut ln, &u, &d);
            let c0 = region_centre(&ln, 0, n);
            for _ in 0..nc {
                ln.beat();
            }
            let c1 = region_centre(&ln, 0, n);
            let moved = (c1 - c0) / 2.0;
            let want = 3.0 * nc as f64 * packet_mean_v(k0, a, l);
            worst = worst.max((moved - want).abs());
            read += 1;
        }
    }
    mk("G-PKT0-LINE", read, if worst <= 5e-6 { 0 } else { 1 }, format!("free packet, 64 beats, |moved - 3 N_c sum w v| worst {:.2e} cells", worst), "5e-6 cells")
}

fn g_wrap(c: &Ctx) -> Out {
    let l = box_cells(c.sz.ring);
    let n = 2 * l;
    let mut worst = 0.0f64;
    let mut read = 0;
    for (_, pi) in packet_patterns(c) {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
            let mut kh = [0.0f64; 3];
            kh[b] = k0[b] / 2.0;
            kh[cc] = k0[cc] / 2.0;
            let va = omega_grad(k0).1[a] / 3.0;
            // the wall runs' start (600 cells, mirrored for a left-mover), scaled with the box
            let st = 600.0 * l as f64 / 2048.0;
            let start = if va >= 0.0 { st } else { (SLAB.0 + SLAB.1) as f64 * l as f64 / 2048.0 - st };
            let mut ln = Line::new(LineCfg::new(n, a, Ext::None, 0.0), kh);
            let (u, d) = packet_line(n, a, k0, k0[a], 1.0, SIGMA_K, l, 2.0 * start);
            set_state(&mut ln, &u, &d);
            for _ in 0..400 {
                ln.beat();
                let s: f64 = (0..2).map(|y| ln.weight(y)).sum::<f64>() + (n - 2..n).map(|y| ln.weight(y)).sum::<f64>();
                worst = worst.max(s);
                read += 1;
            }
        }
    }
    mk("G-WRAP-LINE", read, if worst < 1e-9 { 0 } else { 1 }, format!("free packets from the wall runs' start, 400 beats, box {} cells: max weight within one cell of the seam {:.2e}", l, worst), "1e-9")
}

fn wall_spec(c: &Ctx, arm: WallArm, lam: f64, k0: [f64; 3], a: usize, w: usize) -> WallSpec {
    let l = c.sz.ring;
    let mask = match arm {
        WallArm::N => Some(mask_n(w, 2 * l)),
        WallArm::Gen(k, r) => Some(mask_of(k, r, w, 2 * l)),
        _ => None,
    };
    WallSpec { arm, lam, k0, a, sigma_k: SIGMA_K, l, slab: SLAB, start: 600, mask, fam: None, inside_dist: 200 }
}

pub fn wall_spec_pub(c: &Ctx, arm: WallArm, lam: f64, k0: [f64; 3], a: usize, w: usize) -> WallSpec {
    wall_spec(c, arm, lam, k0, a, w)
}

fn g_wr_window(c: &Ctx) -> Out {
    let mut worst = 0.0f64;
    let mut read = 0;
    for (_, pi) in packet_patterns(c) {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let r = wall_run(&wall_spec(c, WallArm::Free, 0.0, k0, a, 0));
            worst = worst.max(r.r_near);
            read += 1;
        }
    }
    mk("G-WR-WINDOW", read, if worst <= 1e-9 { 0 } else { 1 }, format!("slab off: reflected-window weight at the read, worst {:.2e}", worst), "1e-9")
}

fn g_wall0(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let pp = packet_patterns(c);
    for (_, pi) in pp.iter().take(1) {
        let k0 = c.pats[*pi].k;
        for a in 0..3 {
            let free = wall_state(&wall_spec(c, WallArm::Free, 0.0, k0, a, 0), 60);
            for arm in [WallArm::N, WallArm::Gen(Kind::Flat, 4), WallArm::Gen(Kind::Flat, 8)] {
                for w in [0usize, 8] {
                    let s = wall_state(&wall_spec(c, arm, 0.0, k0, a, w), 60);
                    read += 1;
                    if s != free {
                        bad += 1;
                    }
                }
            }
        }
    }
    mk("G-WALL0", read, bad, "lam = 0 wall runs (N, G_4^flat, G_8^flat; w 0, 8; three axes; 60 beats) against the free run, bit for bit".into(), "bit for bit")
}

/// Development: time one front run (`N`, `G2`, `G4`, `G8` at lam 0.05), printed with the sizes; no read is made.
pub fn time_front(c: &Ctx, which: &str) {
    let cand = match which {
        "G2" => Cand::G(2, 0.05),
        "G4" => Cand::G(4, 0.05),
        "G8" => Cand::G(8, 0.05),
        _ => Cand::N(0.05),
    };
    let t0 = Instant::now();
    let _ = front_of(c, cand);
    println!("TIME front {} grid {} ring {}: {:.1} s (development timing, not a read)", cand_name(cand), c.sz.grid, c.sz.ring, t0.elapsed().as_secs_f64());
}

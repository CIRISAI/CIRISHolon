//! The slab arm's gates (set `slab`): G-SLAB-BIJ, G-SLAB-FLUX, G-SLAB-UNI, G-SLAB-IN, G-SLAB-OUT, G-FRONT-READ, G-COMB, G-WALLFAM.
//! The front runs and the slab wall runs are cached per (run, active plant), so the gates and the reads of one process share them.
use super::*;
use holon_closure::drift2::line::*;
use holon_closure::drift2::modes::*;
use holon_closure::drift2::slab::*;
use std::collections::HashMap;
use std::f64::consts::PI;
use std::sync::{Arc, Mutex, OnceLock};

/// The staked geometry: ring `L` cells (`n = 2L` half-cells), slab cells `[800, 1440)` (scaled with the ring off the staked size), the inside
/// start at the slab centre (cell 1120) and the outside start at cell 500.
pub struct Geo {
    pub l: usize,
    pub n: usize,
    pub slab: (usize, usize),
    pub x0: usize,
    pub x1: usize,
    pub start_in: usize,
    pub start_out: usize,
}

pub fn geo(c: &Ctx) -> Geo {
    let l = c.sz.ring;
    let sc = |x: usize| x * l / 2048;
    let slab = (sc(800), sc(1440));
    Geo { l, n: 2 * l, slab, x0: 2 * slab.0, x1: 2 * slab.1, start_in: slab.0 + slab.1, start_out: 2 * sc(500) }
}

/// The active plant (0: none), for the cache key.
pub fn active_plant() -> u16 {
    // plants that do not touch the cached runs (30 flux count, 32 front read, 36 family matrices, 37 line window) share the clean runs
    match (1..=200u16).find(|&p| drift2::plant(p)).unwrap_or(0) {
        30 | 32 | 36 | 37 => 0,
        p => p,
    }
}

/// The front-run kinds of the slab arm.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum FR {
    S2In,
    S2TIn,
    D2Ref,
    FreeTwiceRef,
    S2Out,
    S2TOut,
    FreeOut,
}

fn fr_cache() -> &'static Mutex<HashMap<(FR, usize, u16, usize, usize), Arc<FrontRes>>> {
    static C: OnceLock<Mutex<HashMap<(FR, usize, u16, usize, usize), Arc<FrontRes>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

/// Beats of the front runs: `N = 63` frames is 21 beats (ticks); checks after every beat (`N = 3, 6, ..., 63`). The free-twice reference runs 42
/// beats with checks at the even beats.
pub fn front(c: &Ctx, kind: FR, a: usize) -> Arc<FrontRes> {
    let key = (kind, a, active_plant(), c.sz.ring, c.sz.grid);
    if let Some(r) = fr_cache().lock().unwrap().get(&key) {
        return r.clone();
    }
    let g = geo(c);
    let beats = c.sz.frames / 3;
    let (cfg, start, nb, checks): (LineCfg, usize, usize, Vec<usize>) = match kind {
        FR::S2In => (cfg_s2(g.n, a, g.x0, g.x1, &WallRule::plain()), g.start_in, beats, (1..=beats).collect()),
        FR::S2TIn => (cfg_s2t(g.n, a, g.x0, g.x1), g.start_in, beats, (1..=beats).collect()),
        FR::D2Ref => (LineCfg::new(g.n, a, Ext::D(2), 0.0), g.start_in, beats, (1..=beats).collect()),
        FR::FreeTwiceRef => (LineCfg::new(g.n, a, Ext::None, 0.0), g.start_in, 2 * beats, (1..=beats).map(|b| 2 * b).collect()),
        FR::S2Out => (cfg_s2(g.n, a, g.x0, g.x1, &WallRule::plain()), g.start_out, beats, (1..=beats).collect()),
        FR::S2TOut => (cfg_s2t(g.n, a, g.x0, g.x1), g.start_out, beats, (1..=beats).collect()),
        FR::FreeOut => (LineCfg::new(g.n, a, Ext::None, 0.0), g.start_out, beats, (1..=beats).collect()),
    };
    let sp = holon_closure::drift2::line::RunSpec { cfg, start, beats: nb, checks, grid: c.sz.grid, th: c.th };
    let r = Arc::new(front_run(&sp));
    fr_cache().lock().unwrap().insert(key, r.clone());
    r
}

/// The 9 stake pairs: the three packet patterns, axes 1 to 3 (index 0 to 2). `(class, pattern index, axis)`.
pub fn pairs(c: &Ctx) -> Vec<(&'static str, usize, usize)> {
    let mut v = Vec::new();
    for (name, i) in packet_patterns(c) {
        for a in 0..3 {
            v.push((name, i, a));
        }
    }
    v
}

pub const SIGMA_K: f64 = 2.0 * PI / 256.0;

fn sw_cache() -> &'static Mutex<HashMap<(bool, usize, usize, u16, usize), Arc<SlabWallRes>>> {
    static C: OnceLock<Mutex<HashMap<(bool, usize, usize, u16, usize), Arc<SlabWallRes>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

/// The staked slab wall run of a pair, plain rule (cached): packet start cell 600, reads 200 cells inside / beyond.
pub fn slab_wall(c: &Ctx, s2t: bool, pi: usize, a: usize) -> Arc<SlabWallRes> {
    let key = (s2t, pi, a, active_plant(), c.sz.ring);
    if let Some(r) = sw_cache().lock().unwrap().get(&key) {
        return r.clone();
    }
    let g = geo(c);
    let arm = if s2t { WallArm::S2T } else { WallArm::S2 };
    let start = 600 * g.l / 2048;
    let r = Arc::new(slab_wall_run(arm, c.pats[pi].k, a, SIGMA_K, g.l, g.slab, start, 200.0, None));
    sw_cache().lock().unwrap().insert(key, r.clone());
    r
}

/// All 18 slab wall runs, in parallel (blocks of runs; the result does not depend on the thread count).
pub fn slab_walls(c: &Ctx) -> Vec<(&'static str, usize, usize, bool, Arc<SlabWallRes>)> {
    let ps = pairs(c);
    let mut jobs = Vec::new();
    for &(nm, pi, a) in &ps {
        for s2t in [false, true] {
            jobs.push((nm, pi, a, s2t));
        }
    }
    let th = c.th;
    let todo: Vec<_> = jobs.iter().filter(|j| !sw_cache().lock().unwrap().contains_key(&(j.3, j.1, j.2, active_plant(), c.sz.ring))).cloned().collect();
    let g = geo(c);
    let plant_now = active_plant();
    let res = par_map(&todo, th, |&(_, pi, a, s2t)| {
        drift2::set_plant(plant_now);
        let arm = if s2t { WallArm::S2T } else { WallArm::S2 };
        slab_wall_run(arm, c.pats[pi].k, a, SIGMA_K, g.l, g.slab, 600 * g.l / 2048, 200.0, None)
    });
    for (j, r) in todo.iter().zip(res) {
        sw_cache().lock().unwrap().insert((j.3, j.1, j.2, plant_now, c.sz.ring), Arc::new(r));
    }
    jobs.iter().map(|&(nm, pi, a, s2t)| (nm, pi, a, s2t, slab_wall(c, s2t, pi, a))).collect()
}

/// A random complex spinor field of norm one on the whole ring (fixed seed).
pub fn random_field(n: usize, seed: u64) -> (Vec<C>, Vec<C>) {
    let mut rng = Rng(seed);
    let mut u = vec![(0.0, 0.0); n];
    let mut d = vec![(0.0, 0.0); n];
    let mut s = 0.0;
    for y in 0..n {
        u[y] = (rng.next() - 0.5, rng.next() - 0.5);
        d[y] = (rng.next() - 0.5, rng.next() - 0.5);
        s += cnorm2(u[y]) + cnorm2(d[y]);
    }
    let f = 1.0 / s.sqrt();
    for y in 0..n {
        u[y] = cscale(u[y], f);
        d[y] = cscale(d[y], f);
    }
    (u, d)
}

/// The transverse half-cell momenta of the unitarity lines: grid indices `(3, 11)`, `(17, 40)`, `(0, 0)`, `(31, 5)` of the 64 grid.
pub fn uni_lines(grid: usize) -> Vec<(f64, f64)> {
    [(3usize, 11usize), (17, 40), (0, 0), (31, 5)].iter().map(|&(i, j)| (2.0 * PI * (i % grid) as f64 / grid as f64, 2.0 * PI * (j % grid) as f64 / grid as f64)).collect()
}

/// Norm deviations of a random field after 7 and 21 beats (21 and 63 frames) of `cfg`, per axis and line: `(max dev at 21, max dev at 63)`.
pub fn norm_devs<F: Fn(usize) -> LineCfg>(c: &Ctx, mk_cfg: F) -> (f64, f64, usize) {
    let g = geo(c);
    let (mut d21, mut d63, mut cnt) = (0.0f64, 0.0f64, 0usize);
    for a in 0..3 {
        let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
        for (li, &(kb, kc)) in uni_lines(c.sz.grid).iter().enumerate() {
            let mut kh = [0.0f64; 3];
            kh[b] = kb;
            kh[cc] = kc;
            let mut line = Line::new(mk_cfg(a), kh);
            let (u, d) = random_field(g.n, 1000 + 10 * a as u64 + li as u64);
            set_state(&mut line, &u, &d);
            for beat in 1..=21 {
                line.beat();
                if beat == 7 {
                    d21 = d21.max((line.norm() - 1.0).abs());
                }
                if beat == 21 {
                    d63 = d63.max((line.norm() - 1.0).abs());
                    let inside = region_weight(&line, g.x0, g.x1);
                    let outside = region_weight(&line, 0, g.x0) + region_weight(&line, g.x1, g.n);
                    d63 = d63.max((inside + outside - 1.0).abs());
                }
            }
            cnt += 1;
        }
    }
    (d21, d63, cnt)
}

fn g_bij(c: &Ctx) -> Out {
    let g = geo(c);
    let (n, x0, x1) = (g.n, g.x0, g.x1);
    let (mut read, mut bad) = (0usize, 0usize);
    let mut notes = Vec::new();
    for z in 1..=2usize {
        let base = s2_base(n, x0, x1, z);
        let ch = choices_of(z);
        for &c0 in &ch {
            for &c1 in &ch {
                let mut rule = WallRule::plain();
                rule.c[0][z - 1] = c0;
                rule.c[1][z - 1] = c1;
                let p = s2_perm(n, x0, x1, z, &rule);
                let (holes, clashes) = bijection_check(&p);
                let (moved, flip) = moved_states(&p, &base);
                read += 1;
                if holes != 0 || clashes != 0 || moved != 2 * z || !flip || !p.is_bijection() {
                    bad += 1;
                    if notes.len() < 4 {
                        notes.push(format!("S2 z={} rule {:?}/{:?}: holes {} clashes {} moved {} flip {}", z, c0, c1, holes, clashes, moved, flip));
                    }
                }
            }
        }
        notes.push(format!("S2 z={}: {} members, {} states reassigned per sub-step ({} per wall)", z, ch.len() * ch.len(), 2 * z, z));
        let p = s2t_perm(n, x0, x1, z);
        let (holes, clashes) = bijection_check(&p);
        let (moved, flip) = moved_states(&p, &s2t_base(n, x0, x1, z));
        read += 1;
        if holes != 0 || clashes != 0 || moved != 2 * z || !flip || !p.is_bijection() {
            bad += 1;
            notes.push(format!("S2T z={}: holes {} clashes {} moved {} flip {}", z, holes, clashes, moved, flip));
        } else {
            notes.push(format!("S2T z={}: bijection, {} reflected states, all flip sector", z, moved));
        }
    }
    mk("G-SLAB-BIJ", read, bad, notes.join("; "), "no hole, no clash; 2z moved per sub-step (z per wall), each changes sector")
}

fn g_flux(c: &Ctx) -> Out {
    let g = geo(c);
    let (n, x0, x1) = (g.n, g.x0, g.x1);
    let (mut read, mut bad) = (0usize, 0usize);
    let mut notes = Vec::new();
    for z in 1..=2usize {
        let s2 = flux_table(&s2_perm(n, x0, x1, z, &WallRule::plain()), Some(z));
        let pl = flux_table(&Perm::plain(n, z), Some(z));
        let st = flux_table(&s2t_perm(n, x0, x1, z), Some(z));
        let s2t: Vec<(i64, i64)> = pl.iter().zip(st.iter()).map(|(p, s)| (p.0 + s.0, p.1 + s.1)).collect();
        for (arm, t) in [("S2", &s2), ("S2T", &s2t)] {
            let (mut deep, mut outs) = ((0i64, 0i64), (0i64, 0i64));
            let mut wall_rows = Vec::new();
            for cut in 0..n {
                read += 1;
                let (cp, cm) = t[cut];
                if cp + cm != 0 {
                    bad += 1;
                }
                // distance of the cut (between cut and cut+1) from the walls x0 (between x0-1 and x0) and x1
                let dw = ((cut as i64 + 1 - x0 as i64).abs()).min((cut as i64 + 1 - x1 as i64).abs()) as usize;
                let inside = cut + 1 > x0 && cut + 1 < x1;
                if dw > 4 * z {
                    let want = if inside { (2 * z as i64, -2 * z as i64) } else { (z as i64, -(z as i64)) };
                    if (cp, cm) != want {
                        bad += 1;
                    }
                    if inside {
                        deep = (cp, cm);
                    } else {
                        outs = (cp, cm);
                    }
                } else if dw <= 2 * z {
                    wall_rows.push(format!("{}:{:+}/{:+}", cut as i64 + 1 - if (cut as i64 + 1 - x0 as i64).abs() <= (cut as i64 + 1 - x1 as i64).abs() { x0 as i64 } else { x1 as i64 }, cp, cm));
                }
            }
            notes.push(format!("{} z={}: deep {:+}/{:+}, outside {:+}/{:+}, walls [{}]", arm, z, deep.0, deep.1, outs.0, outs.1, wall_rows.join(" ")));
        }
    }
    mk("G-SLAB-FLUX", read, bad, notes.join("; "), "net 0 at every cut; C+/C- = +-2z deep inside, +-z outside, per sub-step (S2T: full and slab sub-step summed)")
}

fn g_uni(c: &Ctx) -> Out {
    let g = geo(c);
    let (a21, a63, n1) = norm_devs(c, |a| cfg_s2(g.n, a, g.x0, g.x1, &WallRule::plain()));
    let (b21, b63, n2) = norm_devs(c, |a| cfg_s2t(g.n, a, g.x0, g.x1));
    let bad = (a21 > 1e-13) as usize + (a63 > 1e-13) as usize + (b21 > 1e-13) as usize + (b63 > 2e-13) as usize;
    mk("G-SLAB-UNI", n1 + n2, bad, format!("random fields, 3 axes x 4 lines: S2 |norm-1| {:.2e} (21 frames) {:.2e} (63); S2T {:.2e} (21) {:.2e} (63); inside+outside = norm", a21, a63, b21, b63), "S2 1e-13, 1e-13; S2T 1e-13, 2e-13")
}

fn bitdiff(a: &[f64], b: &[f64]) -> (usize, f64) {
    let mut cnt = 0;
    let mut mx = 0.0f64;
    for (x, y) in a.iter().zip(b.iter()) {
        if x.to_bits() != y.to_bits() {
            cnt += 1;
            mx = mx.max((x - y).abs());
        }
    }
    (cnt, mx)
}

fn g_in(c: &Ctx) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let mut notes = Vec::new();
    for a in 0..3 {
        let (s2, d2) = (front(c, FR::S2In, a), front(c, FR::D2Ref, a));
        let (s2t, ft) = (front(c, FR::S2TIn, a), front(c, FR::FreeTwiceRef, a));
        let (mut n1, mut m1, mut n2, mut m2) = (0usize, 0.0f64, 0usize, 0.0f64);
        for i in 0..s2.profiles.len() {
            let (x, y) = bitdiff(&s2.profiles[i], &d2.profiles[i]);
            n1 += x;
            m1 = m1.max(y);
            let (x, y) = bitdiff(&s2t.profiles[i], &ft.profiles[i]);
            n2 += x;
            m2 = m2.max(y);
            read += 2;
        }
        if n1 > 0 {
            bad += 1;
        }
        if n2 > 0 {
            bad += 1;
        }
        notes.push(format!("axis {}: S2 vs D_2 {} sites differ (max {:.1e}); S2T vs free twice {} differ (max {:.1e})", a + 1, n1, m1, n2, m2));
    }
    mk("G-SLAB-IN", read, bad, notes.join("; "), "bit for bit at every check N = 3..63")
}

fn g_out(c: &Ctx) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let mut notes = Vec::new();
    for a in 0..3 {
        let f = front(c, FR::FreeOut, a);
        for (nm, k) in [("S2", FR::S2Out), ("S2T", FR::S2TOut)] {
            let s = front(c, k, a);
            let mut nd = 0;
            for i in 0..s.profiles.len() {
                nd += bitdiff(&s.profiles[i], &f.profiles[i]).0;
                read += 1;
            }
            if nd > 0 {
                bad += 1;
            }
            notes.push(format!("axis {} {}: {} sites differ from the free walk", a + 1, nm, nd));
        }
    }
    mk("G-SLAB-OUT", read, bad, notes.join("; "), "bit for bit equal to the free undriven walk")
}

fn g_front_read(c: &Ctx) -> Out {
    let g = geo(c);
    let (mut read, mut bad) = (0usize, 0usize);
    let mut notes = Vec::new();
    // synthetic profiles: support to +-10 half-cells (5 cells) and to 9 half-cells (4.5 cells) about c0
    for (r, want) in [(10usize, 5.0f64), (9, 4.5)] {
        let c0 = g.n / 2;
        let mut p = vec![0.0f64; g.n];
        for y in c0 - r..=c0 + r {
            p[y] = if y == c0 + r { 1e-300 } else { 1.0 };
        }
        let hf = hard_front(&p, c0);
        read += 1;
        if hf != want {
            bad += 1;
        }
        notes.push(format!("synthetic {} half-cells: {}", r, hf));
    }
    for a in 0..3 {
        for (nm, k, start, m) in [("S2 in", FR::S2In, g.start_in, 2.0), ("S2T in", FR::S2TIn, g.start_in, 2.0), ("S2 out", FR::S2Out, g.start_out, 1.0), ("S2T out", FR::S2TOut, g.start_out, 1.0)] {
            let f = front(c, k, a);
            let mut off = 0;
            for (i, p) in f.profiles.iter().enumerate() {
                let nfr = 3.0 * (i + 1) as f64;
                read += 1;
                if hard_front(p, start) != m * nfr {
                    bad += 1;
                    off += 1;
                }
            }
            if off > 0 {
                notes.push(format!("axis {} {}: {} checks off {}N", a + 1, nm, off, m));
            }
        }
    }
    mk("G-FRONT-READ", read, bad, notes.join("; "), "synthetic radius exact; S2, S2T front 2N inside and N outside exactly at N = 3..63")
}

fn g_comb(c: &Ctx) -> Out {
    let w = slab_walls(c);
    let (mut read, mut bad) = (0usize, 0usize);
    let mut worst = 0.0f64;
    let mut rows = Vec::new();
    for (nm, _pi, a, s2t, r) in &w {
        if *s2t {
            continue;
        }
        read += 1;
        let d = (r.comb_sum - 1.0).abs();
        worst = worst.max(d);
        if d > 1e-6 {
            bad += 1;
            rows.push(format!("{} ax{} m32 {:?} k {:?} dir {} t1 {} R_near {:.4} free {:.2e} speed_in {:.4} band_speed {:.4} other-band {:.3e}; all inside roots (k' band weight v): {}", nm, a + 1, c.pats[*_pi].m32, c.pats[*_pi].k, r.dir, r.t1, r.r_near, r.r_near_free, r.speed_in, r.band_speed, r.opp_share, r.all_roots.iter().filter(|x| x.2 > 1e-9).map(|x| format!("{:+.4} {:+} {:.3e} {:+.4}", x.0, x.1, x.2, x.3)).collect::<Vec<_>>().join("; ")));
        }
        rows.push(format!("{} ax{} {:.2e} (v_out {:.4}, inside {:.4}, roots {})", nm, a + 1, r.comb_sum - 1.0, r.v_out, r.inside, r.roots.iter().map(|x| format!("{:+.4}:{:.3e}@{:+.5}", x.0, x.3, x.2)).collect::<Vec<_>>().join(" ")));
    }
    // DRIFT2_SLAB_DIAG=1 (or 2): print the slab reads (and 2: the family-(i) search) from inside this gate whatever its verdict. They are
    // diagnostics, labelled so: a red gate makes the arm NOT READ, and `main` reads only after the set is green.
    if drift2::plant(0) || active_plant() == 0 {
        if let Ok(v) = std::env::var("DRIFT2_SLAB_DIAG") {
            println!("DIAGNOSTIC BEGIN (printed from inside G-COMB; not a read if any slab gate is red; G-COMB {})", if bad == 0 { "green" } else { "red" });
            super::rs::slab(c);
            if v == "2" {
                super::rs::search(c);
            }
            println!("DIAGNOSTIC END");
        }
    }
    mk("G-COMB", read, bad, format!("S2 inside packets, comb windows +-8 sigma_k summed over the windowed inside weight minus 1: worst {:.2e} [{}]", worst, rows.join(", ")), "1e-6")
}

fn g_wallfam(c: &Ctx) -> Out {
    let g = geo(c);
    let (mut read, mut bad) = (0usize, 0usize);
    let mut worst_u = 0.0f64;
    let mut worst_n = 0.0f64;
    for &w in &[0usize, 2, 8] {
        for seed in 0..8u64 {
            let mut rng = Rng(7000 + 100 * w as u64 + seed);
            let mut fam = WallFam::plain(w);
            for wall in 0..2 {
                for z in 1..=2usize {
                    let ch = choices_of(z);
                    fam.rule.c[wall][z - 1] = ch[(rng.next() * ch.len() as f64) as usize % ch.len()];
                }
                fam.v[wall] = [rng.next() * 6.0 - 3.0, rng.next() * 6.0 - 3.0, rng.next() * 6.0 - 3.0];
                for s in 0..2 * w {
                    fam.graded[wall][s] = [rng.next() * 6.0 - 3.0, rng.next() * 6.0 - 3.0, rng.next() * 6.0 - 3.0];
                }
            }
            read += 1;
            let (ok_u, wu) = fam_unitary(&fam, g.n, 0, g.x0, g.x1, 1e-15);
            worst_u = worst_u.max(wu);
            let bij = (1..=2).all(|z| s2_perm(g.n, g.x0, g.x1, z, &fam.rule).is_bijection());
            // norm after 63 frames, a random field, one line
            let mut line = Line::new(cfg_family(g.n, (seed % 3) as usize, g.x0, g.x1, &fam), [0.3, 1.1, 0.7]);
            let (u, d) = random_field(g.n, 9000 + seed);
            set_state(&mut line, &u, &d);
            for _ in 0..21 {
                line.beat();
            }
            let dn = (line.norm() - 1.0).abs();
            worst_n = worst_n.max(dn);
            if !ok_u || !bij || dn > 1e-13 {
                bad += 1;
            }
        }
    }
    mk("G-WALLFAM", read, bad, format!("24 random members (w = 0, 2, 8): worst |V^+V - 1| {:.2e}, all rules bijections, worst |norm - 1| after 63 frames {:.2e}", worst_u, worst_n), "V^+V 1e-15 per site; norm 1e-13; bijection")
}

pub fn gates() -> Vec<G> {
    vec![
        G { name: "G-SLAB-BIJ", set: "slab", run: g_bij },
        G { name: "G-SLAB-FLUX", set: "slab", run: g_flux },
        G { name: "G-SLAB-UNI", set: "slab", run: g_uni },
        G { name: "G-SLAB-IN", set: "slab", run: g_in },
        G { name: "G-SLAB-OUT", set: "slab", run: g_out },
        G { name: "G-FRONT-READ", set: "slab", run: g_front_read },
        G { name: "G-COMB", set: "slab", run: g_comb },
        G { name: "G-WALLFAM", set: "slab", run: g_wallfam },
    ]
}

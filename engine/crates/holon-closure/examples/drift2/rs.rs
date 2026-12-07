//! The slab arm's reads: `slab` (B11, lines S-FRONT, SM, WR) and `search` (line WALL). Gate set `slab` is run before either by `main`.
use super::gs::*;
use super::*;
use holon_closure::drift2::line::*;

use holon_closure::drift2::slab::*;
use std::time::Instant;

pub fn slab(c: &Ctx) {
    let g = geo(c);
    println!("== B11 slab fronts: delta start inside at cell {} (slab centre), outside at cell {}; slab cells [{}, {}); hard front (cells) at N = 3..{} frames; weight beyond m N", g.start_in / 2, g.start_out / 2, g.slab.0, g.slab.1, c.sz.frames);
    let mut sf_bad = 0usize;
    let mut sf_read = 0usize;
    for a in 0..3 {
        for (nm, k, start, m) in [("S2 in", FR::S2In, g.start_in, 2.0f64), ("S2T in", FR::S2TIn, g.start_in, 2.0), ("S2 out", FR::S2Out, g.start_out, 1.0), ("S2T out", FR::S2TOut, g.start_out, 1.0)] {
            let f = front(c, k, a);
            let mut fr = Vec::new();
            let mut beyond = 0.0f64;
            for (i, p) in f.profiles.iter().enumerate() {
                let nfr = 3.0 * (i + 1) as f64;
                let hf = hard_front(p, start);
                fr.push(format!("{}", hf));
                beyond = beyond.max(tail_beyond(p, start, m * nfr));
                sf_read += 1;
                if hf != m * nfr {
                    sf_bad += 1;
                }
            }
            println!("FRONT axis {} {:7} fronts [{}] weight beyond {}N max {:e} norm N=21 {:.15} N=63 {:.15}", a + 1, nm, fr.join(" "), m, beyond, f.norms[6], f.norms[20]);
            if beyond != 0.0 {
                sf_bad += 1;
            }
        }
    }
    println!("LINE S-FRONT: {} ({} checks read, {} off; P15: inside 2N, outside N, exact; weight beyond exactly 0)", if sf_bad == 0 && sf_read > 0 { "S-EXACT" } else { "S-OTHER (B0)" }, sf_read, sf_bad);

    println!("== B11 flux (net and per-sector, per sub-step)");
    for gg in gates() {
        if gg.name == "G-SLAB-FLUX" || gg.name == "G-SLAB-BIJ" || gg.name == "G-SLAB-UNI" {
            let o = (gg.run)(c);
            println!("{}: {}", o.name, o.detail);
        }
    }

    println!("== slab wall runs (plain rule): packet start cell 600 (left-movers at the mirror image), sigma_k = 2 pi/256, reads at t1 (centre 200 cells inside), t1b (400), t2 (transmitted centre 200 cells beyond the far wall)");
    let walls = slab_walls(c);
    let (mut wr_read, mut wr_out) = (0usize, Vec::new());
    let (mut sm_read, mut sm_bad) = (0usize, Vec::new());
    for (nm, pi, a, s2t, r) in &walls {
        let p = &c.pats[*pi];
        let arm = if *s2t { "S2T" } else { "S2" };
        println!(
            "WALL {} m32 {:?} axis {} {:3} dir {:+} v_out {:.6} v_in {:.6} t1 {} t1b {} t2 {} R_near {:.6} (free-run read {:.2e}) inside {:.6} T_first {:.6} (all beyond {:.6}) R_far {:.6} norm_dev {:.1e} seam {:.1e}",
            nm, p.m32, a + 1, arm, r.dir, r.v_out, r.v_in, r.t1, r.t1b, r.t2, r.r_near, r.r_near_free, r.inside, r.t_first, r.t_first_total, r.r_far, r.norm_dev, r.seam
        );
        for &(root, band, mk_, w, v) in &r.roots {
            println!("   root k' {:+.6} band {:+} v {:+.6} weight {:.6e} mean k {:+.6} (k - root {:+.2e})", root, band, v, w, mk_, mk_ - root);
        }
        let rel = (r.speed_in - r.band_speed) / r.band_speed;
        println!(
            "   comb/roots sum {:.9} other-band share {:.3e} centre speed {:+.6} weighted band speed {:+.6} rel {:+.2e} free speed {:+.6} ratio {:.6}",
            r.comb_sum, r.opp_share, r.speed_in, r.band_speed, rel, r.speed_free, r.speed_in / r.speed_free
        );
        println!("   near-wall layer (40 cells inside) weight at t1 {:.4e} at t1b {:.4e}; inside roots, all, weight > 1e-6: {}", r.layer_t1, r.layer_t1b, r.all_roots.iter().filter(|x| x.2 > 1e-6).map(|x| format!("{:+.4}/{:+}:{:.3e}", x.0, x.1, x.2)).collect::<Vec<_>>().join(" "));
        // WR: both walls in [1/12, 1/2]
        for (wn, x) in [("R_near", r.r_near), ("R_far", r.r_far)] {
            wr_read += 1;
            if !(x >= 1.0 / 12.0 && x <= 0.5) {
                wr_out.push(format!("{} ax{} {} {} {:.4}", nm, a + 1, arm, wn, x));
            }
        }
        // SM: P16 on the transmitted packet, P17 positions
        sm_read += 1;
        if rel.abs() > 1e-3 {
            sm_bad.push(format!("{} ax{} {} P16 rel {:+.2e}", nm, a + 1, arm, rel));
        }
        for &(root, band, mk_, w, _) in &r.roots {
            if band == 1 && w >= 1e-6 {
                sm_read += 1;
                if (mk_ - root).abs() > 5e-4 {
                    sm_bad.push(format!("{} ax{} {} P17 root {:+.4} off {:+.2e}", nm, a + 1, arm, root, mk_ - root));
                }
            }
        }
    }
    println!("== bulk packets (prepared inside at the slab mode, the slab's spinor, slab centre, centre moved 200 cells)");
    let pairs = pairs(c);
    let g2 = geo(c);
    let mut jobs = Vec::new();
    for &(nm, pi, a) in &pairs {
        let k0 = c.pats[pi].k;
        for arm in [WallArm::S2, WallArm::S2T] {
            for (root, band, _) in slab_roots(arm, k0, a) {
                if band == 1 {
                    jobs.push((nm, pi, a, arm, root, band));
                }
            }
        }
    }
    let res = par_map(&jobs, c.th, |&(_, pi, a, arm, root, band)| bulk_run(arm, c.pats[pi].k, a, root, band, SIGMA_K, g2.l, g2.slab, 200.0));
    for (j, b) in jobs.iter().zip(res.iter()) {
        let rel = (b.speed - b.band_speed) / b.band_speed;
        println!("BULK {} m32 {:?} axis {} {} k' {:+.6} band {:+} beats {} centre speed {:+.6} weighted band speed {:+.6} rel {:+.2e} weight in slab {:.12}", j.0, c.pats[j.1].m32, j.2 + 1, arm_name(j.3), b.kp, b.band, b.beats, b.speed, b.band_speed, rel, b.weight_in);
        sm_read += 1;
        if rel.abs() > 1e-3 {
            sm_bad.push(format!("bulk {} ax{} {} k' {:+.4} rel {:+.2e}", j.0, j.2 + 1, arm_name(j.3), b.kp, rel));
        }
    }
    println!("LINE SM: {} ({} reads; {})", if sm_bad.is_empty() && sm_read > 0 { "SM-AGREE" } else { "SM-OFF (B0)" }, sm_read, if sm_bad.is_empty() { "none off".to_string() } else { sm_bad.join("; ") });
    println!("LINE WR: {} ({} reads; outside [1/12, 1/2]: {})", if wr_out.is_empty() && wr_read > 0 { "WR-REFLECTS" } else { "WR-OUTSIDE" }, wr_read, if wr_out.is_empty() { "none".to_string() } else { wr_out.join("; ") });
}

/// The near and far wall indices (geometric: 0 entry `x0`, 1 exit `x1`) of a pair's packet.
fn walls_of(k0: [f64; 3], a: usize) -> (usize, usize) {
    if omega_grad(k0).1[a] >= 0.0 {
        (0, 1)
    } else {
        (1, 0)
    }
}

pub fn search(c: &Ctx) {
    let pairs = pairs(c);
    let sk = SIGMA_K;
    println!("== line WALL: family (i) exhaustively (V = 1, graded wall identity), objective on the reduced ring {} cells, slab {:?} cells, sigma_k = 2 pi/256", RED_L, RED_SLAB);
    // family (i): 16 members per wall (z = 1: 2 choices, z = 2: 8)
    let mut members = Vec::new();
    for &c1 in &choices_of(1) {
        for &c2 in &choices_of(2) {
            members.push((c1, c2));
        }
    }
    let mut jobs = Vec::new();
    for (pidx, &(_, pi, a)) in pairs.iter().enumerate() {
        for far in [false, true] {
            for (mi, _) in members.iter().enumerate() {
                jobs.push((pidx, pi, a, far, mi));
            }
        }
    }
    let frees: Vec<f64> = par_map(&pairs, c.th, |&(_, pi, a)| reflect_free_near(c.pats[pi].k, a, sk));
    let t0 = Instant::now();
    let vals = par_map(&jobs, c.th, |&(pidx, pi, a, far, mi)| {
        let k0 = c.pats[pi].k;
        let (near_w, far_w) = walls_of(k0, a);
        let wall = if far { far_w } else { near_w };
        let mut fam = WallFam::plain(0);
        fam.rule.c[wall][0] = members[mi].0;
        fam.rule.c[wall][1] = members[mi].1;
        reflect_obj2(k0, a, &fam, far, sk, frees[pidx])
    });
    let secs = t0.elapsed().as_secs_f64();
    let per_eval = secs * c.th as f64 / jobs.len() as f64;
    let mut best: Vec<[(f64, usize); 2]> = vec![[(f64::INFINITY, 0), (f64::INFINITY, 0)]; pairs.len()];
    for (j, v) in jobs.iter().zip(vals.iter()) {
        let side = j.3 as usize;
        if *v < best[j.0][side].0 {
            best[j.0][side] = (*v, j.4);
        }
    }
    let plain_idx = members.iter().position(|m| *m == ((0u8, 0usize), (0u8, 0usize))).unwrap();
    for (pidx, &(nm, pi, a)) in pairs.iter().enumerate() {
        let pv = |far: bool| vals[jobs.iter().position(|j| j.0 == pidx && j.3 == far && j.4 == plain_idx).unwrap()];
        let spread = |far: bool| {
            let vs: Vec<f64> = jobs.iter().zip(vals.iter()).filter(|(j, _)| j.0 == pidx && j.3 == far).map(|(_, v)| *v).collect();
            (vs.iter().cloned().fold(f64::INFINITY, f64::min), vs.iter().cloned().fold(f64::NEG_INFINITY, f64::max))
        };
        let (n_lo, n_hi) = spread(false);
        let (f_lo, f_hi) = spread(true);
        println!(
            "SEARCH(i) {} m32 {:?} axis {} reduced-ring: near plain {:.5} best {:.5} (member {:?}) range [{:.5}, {:.5}] free tail {:.2e}; far plain {:.5} best {:.5} (member {:?}) range [{:.5}, {:.5}]",
            nm, c.pats[pi].m32, a + 1, pv(false), best[pidx][0].0, members[best[pidx][0].1], n_lo, n_hi, frees[pidx], pv(true), best[pidx][1].0, members[best[pidx][1].1], f_lo, f_hi
        );
    }
    println!("== confirmation of the best family-(i) member per pair at the staked box (ring {} cells, slab {:?}), plain rule beside", geo(c).l, geo(c).slab);
    let g = geo(c);
    let mut cjobs = Vec::new();
    for (pidx, &(_, pi, a)) in pairs.iter().enumerate() {
        cjobs.push((pidx, pi, a));
    }
    let conf = par_map(&cjobs, c.th, |&(pidx, pi, a)| {
        let k0 = c.pats[pi].k;
        let (near_w, far_w) = walls_of(k0, a);
        let mut fam = WallFam::plain(2);
        fam.rule.c[near_w][0] = members[best[pidx][0].1].0;
        fam.rule.c[near_w][1] = members[best[pidx][0].1].1;
        fam.rule.c[far_w][0] = members[best[pidx][1].1].0;
        fam.rule.c[far_w][1] = members[best[pidx][1].1].1;
        slab_wall_run(WallArm::S2, k0, a, sk, g.l, g.slab, 600 * g.l / 2048, 200.0, Some(&fam))
    });
    let mut clean = 0;
    for ((pidx, pi, a), r) in cjobs.iter().zip(conf.iter()) {
        let ok = r.r_near <= 0.01 && r.r_far <= 0.01;
        if ok {
            clean += 1;
        }
        println!("CONFIRM {} m32 {:?} axis {} best (i) member at w = 2 (graded identity): R_near {:.6} R_far {:.6} {}", pairs[*pidx].0, c.pats[*pi].m32, a + 1, r.r_near, r.r_far, if ok { "clean" } else { "not clean" });
    }
    // the staked (ii)+(iii) search: 9 pairs x w in {0, 2, 8} x 64 seeds x 2000 evaluations x 2 walls
    let total = 9.0 * 3.0 * 64.0 * 2000.0 * 2.0;
    println!(
        "TIMING family (i): {} evaluations in {:.1} s at {} threads: {:.4} s per evaluation per thread; the staked (ii)+(iii) search is {:.3e} evaluations: {:.1} hours at {} threads",
        jobs.len(), secs, c.th, per_eval, total, total * per_eval / c.th as f64 / 3600.0, c.th
    );
    if clean == 9 {
        println!("LINE WALL: WALL-CLEAN (every pair has a family-(i) member, which is a member at w = 2 with V = 1 and the graded wall the identity, with R_near and R_far <= 0.01 confirmed at the staked box)");
    } else if std::env::var("DRIFT2_NM").ok().as_deref() == Some("1") {
        println!("LINE WALL: (ii)+(iii) search requested; not implemented in this run");
    } else {
        println!("LINE WALL: NOT READ ({} of 9 pairs clean by family (i); the staked (ii)+(iii) simplex search was not run: estimate above)", clean);
    }
}

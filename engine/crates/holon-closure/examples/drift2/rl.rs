//! The line arm's reads: `fronts` (lines F, O, WH line parts, T, SC; tables B10 line parts, B12) and `wall` (lines W, R, RT, M, E). The
//! slab arm's `slab` and `search` are the slab fork's.
use super::gl::*;
use super::*;
use holon_closure::drift2::line::*;
use holon_closure::drift2::modes::*;
use holon_closure::drift2::slab::*;
use std::f64::consts::PI;

pub const EPS_LIST: [f64; 4] = [1e-6, 1e-9, 1e-12, 1e-24];
pub const CONE_D: [f64; 4] = [2.0, 5.0, 10.0, 20.0];

fn front_cands() -> Vec<Cand> {
    let mut v = vec![Cand::Undriven];
    for &lam in &LADDER {
        v.push(Cand::N(lam));
    }
    for &lam in &LADDER {
        for r in [1usize, 2, 4, 8] {
            v.push(Cand::K(r, lam));
        }
    }
    for &lam in &LADDER {
        for r in [2usize, 4, 8] {
            v.push(Cand::G(r, lam));
        }
    }
    v.extend([Cand::WhA, Cand::WhB, Cand::D(2), Cand::D(3)]);
    for &e in &LADDER {
        for o in [Osite::O1, Osite::O2, Osite::O3, Osite::O4] {
            v.push(Cand::O(o, e));
        }
    }
    v
}

/// The centre speed (cells per frame) over 21 beats of a packet at the reference pattern `k = (0.3, 0, 0)` on the drive axis 0, and the
/// candidate's band velocity at that `k` (the symbol, where the candidate has one).
fn bulk_speed(c: &Ctx, cand: Cand) -> (f64, Option<f64>) {
    let l = c.sz.ring;
    let n = 2 * l;
    let k0 = [0.3, 0.0, 0.0];
    let mut ln = Line::new(cand_cfg(cand, n, l), [0.0; 3]);
    let (u, d) = packet_line(n, 0, k0, 0.3, 1.0, SIGMA_K, l, 2.0 * 700.0);
    set_state(&mut ln, &u, &d);
    let c0 = region_centre(&ln, 0, n);
    for _ in 0..21 {
        ln.beat();
    }
    let c1 = region_centre(&ln, 0, n);
    let ext = match cand {
        Cand::Undriven => Some(Ext::None),
        Cand::N(_) => Some(Ext::G(Kind::N, 0)),
        Cand::K(r, _) => Some(Ext::K(r)),
        Cand::G(r, _) => Some(Ext::G(Kind::Flat, r)),
        Cand::WhA => Some(Ext::WhA),
        Cand::WhB => Some(Ext::WhB),
        Cand::D(m) => Some(Ext::D(m)),
        Cand::O(Osite::O1, _) => Some(Ext::O1),
        _ => None,
    };
    let lam = match cand {
        Cand::N(l) | Cand::K(_, l) | Cand::G(_, l) | Cand::O(_, l) => l,
        Cand::D(m) => (m - 1) as f64,
        _ => 0.0,
    };
    let v = ext.and_then(|e| v_ext(e, 0, lam, k0));
    ((c1 - c0) / 2.0 / 63.0, v)
}

pub fn fronts(c: &Ctx, only: Option<&str>) {
    let n = 2 * c.sz.ring;
    let nf = 3 * ((c.sz.frames + 2) / 3);
    println!("FRONTS line axis 0 (stake axis 1), ring {} cells, grid {}x{} transverse half-cell momenta, both spin starts, N = {} frames, delta at the ring centre", c.sz.ring, c.sz.grid, c.sz.grid, nf);
    println!("FRONT cols: candidate | hard front cells (per frame) | R_a | weight beyond N R_a | W(400) | eps-fronts 1e-6 1e-9 1e-12 1e-24 (cells) | cone tails d=2 5 10 20 (beyond N R_a + d, R_a = 1 for N, G) | norm after 3 frames | norm after N | bulk speed k=(0.3,0,0) measured / band");
    let mut f_bad = Vec::new();
    let mut o_bad = Vec::new();
    let mut rows: Vec<(Cand, f64, Option<f64>, f64, f64, Vec<f64>, Vec<f64>, f64)> = Vec::new();
    for cand in front_cands() {
        if let Some(o) = only {
            if !cand_name(cand).starts_with(o) {
                continue;
            }
        }
        let fr = front_of(c, cand);
        let c0 = cand_start(cand, n);
        let p = &fr.profiles[2];
        let hf = hard_front(p, c0);
        let ra = cand_range(cand);
        let beyond = ra.map(|r| tail_beyond(p, c0, nf as f64 * r)).unwrap_or(f64::NAN);
        let w400 = tail_beyond(p, c0, 400.0);
        let ef: Vec<f64> = EPS_LIST.iter().map(|&e| eps_front(p, c0, e)).collect();
        let base = nf as f64 * ra.unwrap_or(1.0);
        let tails: Vec<f64> = CONE_D.iter().map(|&d| tail_beyond(p, c0, base + d)).collect();
        let (bs, bv) = bulk_speed(c, cand);
        println!(
            "FRONT {} | {} ({:.6}) | {} | {:e} | {:.6e} | {} | {} | {:.15} | {:.15} | {:.6} / {}",
            cand_name(cand),
            hf,
            hf / nf as f64,
            ra.map(|r| format!("{:.6}", r)).unwrap_or("none".into()),
            beyond,
            w400,
            ef.iter().map(|x| format!("{}", x)).collect::<Vec<_>>().join(" "),
            tails.iter().map(|x| format!("{:.3e}", x)).collect::<Vec<_>>().join(" "),
            fr.norms[0],
            fr.norms[2],
            bs,
            bv.map(|x| format!("{:.6}", x)).unwrap_or("-".into())
        );
        if let Some(r) = ra {
            if hf != nf as f64 * r || beyond != 0.0 {
                f_bad.push(cand_name(cand));
                if matches!(cand, Cand::O(_, _)) {
                    o_bad.push(cand_name(cand));
                }
            }
        }
        rows.push((cand, hf, ra, beyond, w400, ef, tails, fr.norms[0]));
    }
    if only.is_some() {
        return;
    }
    // line F and line O
    println!("BRANCH F {} (hard front = N R_a exactly for K_R, WH-A, WH-B, D_2, D_3, O1 to O4, undriven; cuts are the mode arm's){}", if f_bad.is_empty() { "F-RANGE" } else { "B0" }, if f_bad.is_empty() { String::new() } else { format!(": {}", f_bad.join(", ")) });
    println!("BRANCH O (front part) {} (every on-site candidate front exactly 1 cell per frame; max |v_b| is the mode arm's B5/G-O1){}", if o_bad.is_empty() { "O-ONE" } else { "O-ABOVE (B0)" }, if o_bad.is_empty() { String::new() } else { format!(": {}", o_bad.join(", ")) });
    // B10 line parts
    for (cand, hf, ra, beyond, _, _, _, n3) in rows.iter().filter(|r| matches!(r.0, Cand::WhA | Cand::WhB | Cand::D(_))) {
        println!("B10 {} front per frame {:.9} (range {:.9}) weight beyond {:e} norm after 3 frames {:.15}", cand_name(*cand), hf / nf as f64, ra.unwrap(), beyond, n3);
    }
    let wh_ok = rows.iter().filter(|r| matches!(r.0, Cand::WhA | Cand::WhB | Cand::D(2))).all(|r| r.1 == nf as f64 * r.2.unwrap() && r.3 == 0.0);
    println!("LINE WH (line parts: fronts 7/6, 5/3, 2 per frame, beyond exactly 0.0; the axis-wave |v_a| is G-WH's clause) {}", if wh_ok { "holds" } else { "FAILS (B0)" });
    // T / P2
    let w = |lam: f64| rows.iter().find(|r| r.0 == Cand::N(lam)).map(|r| r.4).unwrap_or(f64::NAN);
    let (w05, w0125) = (w(0.05), w(0.0125));
    let ratio = w05 / w0125;
    let p2 = (1e-6..=1e-3).contains(&w05) && (6e-8..=6e-5).contains(&w0125) && (14.0..=18.0).contains(&ratio);
    println!("P2 N: W(400) at lam 0.05 = {:.6e} (window [1e-6, 1e-3]); at 0.0125 = {:.6e} ([6e-8, 6e-5]); ratio {:.4} ([14, 18]); at 0.025 = {:.6e}", w05, w0125, ratio, w(0.025));
    let tb0 = w05 < 1e-12;
    println!("BRANCH T {}", if tb0 { "B0 (tail below 1e-12 at 0.05)" } else if p2 { "T-UNBOUNDED" } else { "T-OTHER" });
    // SC / P18
    let mut sc_bad = Vec::new();
    for r in rows.iter().filter(|r| matches!(r.0, Cand::G(_, _))) {
        if !(r.6[2] <= 1e-12) {
            sc_bad.push(format!("{} {:.3e}", cand_name(r.0), r.6[2]));
        }
    }
    println!("P18 cone tails at d = 10 for G_R^flat R = 2, 4, 8, ladder: max {:.3e} (bar 1e-12)", rows.iter().filter(|r| matches!(r.0, Cand::G(_, _))).map(|r| r.6[2]).fold(0.0, f64::max));
    println!("BRANCH SC {}{}", if sc_bad.is_empty() { "SC-SOFT" } else { "SC-OTHER" }, if sc_bad.is_empty() { String::new() } else { format!(": {}", sc_bad.join(", ")) });
    // B12
    for r in rows.iter().filter(|r| matches!(r.0, Cand::N(_) | Cand::G(_, _) | Cand::K(_, _))) {
        println!("B12 {} cone tails d=2 5 10 20: {}", cand_name(r.0), r.6.iter().map(|x| format!("{:.3e}", x)).collect::<Vec<_>>().join(" "));
    }
}

pub fn slab(_c: &Ctx) {
    println!("NOT IMPLEMENTED: slab");
}
pub fn search(_c: &Ctx) {
    println!("NOT IMPLEMENTED: search");
}

// ------------------------------------------------------------------------------------------------------------------------------
// the wall arm (lines W, R, RT, M, E)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone)]
struct WRow {
    pat: usize,
    a: usize,
    arm: WallArm,
    lam: f64,
    w: usize,
    r: WallRes,
}

fn arm_kind(arm: WallArm) -> (Kind, usize) {
    match arm {
        WallArm::Gen(k, r) => (k, r),
        _ => (Kind::N, 0),
    }
}

pub fn wall(c: &Ctx) {
    let pp = packet_patterns(c);
    let arms = [WallArm::N, WallArm::Gen(Kind::Flat, 4), WallArm::Gen(Kind::Flat, 8)];
    let ws = [0usize, 8, 16];
    let n = 2 * c.sz.ring;
    // build the masks once (the N block's decomposition is the costly part)
    for &w in &ws {
        let _ = mask_n(w, n);
        for r in [4usize, 8] {
            let _ = mask_of(Kind::Flat, r, w, n);
        }
    }
    let mut specs = Vec::new();
    for &(_, pi) in &pp {
        for a in 0..3 {
            for &lam in &LADDER {
                for &arm in &arms {
                    for &w in &ws {
                        specs.push((pi, a, arm, lam, w));
                    }
                }
            }
        }
    }
    let t0 = Instant::now();
    let rows: Vec<WRow> = par_map(&specs, c.th, |&(pi, a, arm, lam, w)| {
        let k0 = c.pats[pi].k;
        let r = wall_run(&wall_spec_pub(c, arm, lam, k0, a, w));
        WRow { pat: pi, a, arm, lam, w, r }
    });
    eprintln!("wall runs {} in {:.1} s", rows.len(), t0.elapsed().as_secs_f64());
    println!("WALL packet patterns: {}", pp.iter().map(|(cl, pi)| format!("{} m32 {:?} k {:?}", cl, c.pats[*pi].m32, c.pats[*pi].k)).collect::<Vec<_>>().join("; "));
    println!("WALL cols: m32 axis(1-based) arm lam w | dir t1 t1b t2 | R_x inside outside_other book | k' pred, k_in mean, weight | speed_in speed_free ratio phi'(k') | k_refl v_refl | impulse I_pred | norm_dev shell");
    let mut shell_max = 0.0f64;
    let mut norm_max = 0.0f64;
    let mut book_max = 0.0f64;
    for row in &rows {
        let k0 = c.pats[row.pat].k;
        let (kind, rr) = arm_kind(row.arm);
        let kp = phi_root(kind, rr, row.lam, k0[row.a]);
        let php = phi_prime(kind, rr, row.lam, kp);
        let refl = reflected_roots(k0, row.a);
        let kpp = refl.chosen.map(|x| x.0).unwrap_or(f64::NAN);
        let ipred = row.r.inside * (kp - k0[row.a]) + row.r.r_near * (kpp - k0[row.a]);
        let kin = row.r.k_inside.first().cloned().unwrap_or((f64::NAN, f64::NAN, f64::NAN));
        shell_max = shell_max.max(row.r.shell);
        norm_max = norm_max.max(row.r.norm_dev);
        book_max = book_max.max(row.r.book.abs());
        println!(
            "WALL {:?} {} {} {} {} | {} {} {} {} | {:.6e} {:.9} {:.3e} {:.1e} | {:.9} {:.9} {:.6} | {:.9} {:.9} {:.6} {:.9} | {:.9} {:.6e} | {:.6e} {:.6e} | {:.1e} {:.1e}",
            c.pats[row.pat].m32,
            row.a + 1,
            arm_name(row.arm),
            row.lam,
            row.w,
            row.r.dir,
            row.r.t1,
            row.r.t1b,
            row.r.t2,
            row.r.r_near,
            row.r.inside,
            row.r.outside_other,
            row.r.book,
            kp,
            kin.1,
            kin.2,
            row.r.speed_in,
            row.r.speed_free,
            row.r.speed_in / row.r.speed_free,
            php,
            row.r.k_refl,
            row.r.v_refl,
            row.r.impulse,
            ipred,
            row.r.norm_dev,
            row.r.shell
        );
    }
    println!("WALL bookkeeping: max |R_x + inside + outside - 1| {:.2e}; max |norm - 1| {:.2e}; max seam weight (G-WRAP-LINE at every read) {:.2e} (bar 1e-9): {}", book_max, norm_max, shell_max, if shell_max < 1e-9 { "PASS" } else { "FAIL (B0)" });
    let find = |pat: usize, a: usize, arm: WallArm, lam: f64, w: usize| rows.iter().find(|r| r.pat == pat && r.a == a && r.arm == arm && r.lam == lam && r.w == w).unwrap();
    // ---------------- line W / P3
    let mut w_out = Vec::new();
    let mut ratios = Vec::new();
    for &(_, pi) in &pp {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let rx = find(pi, a, WallArm::N, 0.05, 0).r.r_near;
            let rt = r_k(k0, a, 0.05, 0, Fault::NONE);
            let q = rx / rt;
            println!("P3 m32 {:?} axis {}: R_x {:.6e} R_t (DRIFT-1 R_k(0.05), sudden, exact) {:.6e} ratio {:.4}", c.pats[pi].m32, a + 1, rx, rt, q);
            ratios.push(q);
            if !(0.25..=4.0).contains(&q) {
                w_out.push(format!("{:?} axis {} {:.4}", c.pats[pi].m32, a + 1, q));
            }
        }
    }
    println!("BRANCH W {}{}", if w_out.is_empty() { "W-SAME-ORDER" } else { "W-OFF" }, if w_out.is_empty() { String::new() } else { format!(": {}", w_out.join(", ")) });
    // ---------------- line R / P4
    let mut r_out = Vec::new();
    let mut n_cover = [0usize; 2];
    for &(_, pi) in &pp {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let rf = reflected_roots(k0, a);
            let wstar = 6.325 / rf.dk;
            for (wi, &w) in [8usize, 16].iter().enumerate() {
                if w as f64 >= wstar {
                    n_cover[wi] += 1;
                }
            }
            for arm in [WallArm::N, WallArm::Gen(Kind::Flat, 8)] {
                let r0 = find(pi, a, arm, 0.05, 0).r.r_near;
                for &w in &[8usize, 16] {
                    let rw = find(pi, a, arm, 0.05, w).r.r_near;
                    let q = rw / r0;
                    let verdict = if w as f64 >= wstar {
                        if q <= 0.1 { "ok (w >= w*: <= 0.1)" } else { "OUT (w >= w*, ratio > 0.1)" }
                    } else if (w as f64) <= wstar / 2.0 {
                        if q > 0.1 { "ok (w <= w*/2: > 0.1)" } else { "OUT (w <= w*/2, ratio <= 0.1)" }
                    } else {
                        "not staked (w*/2 < w < w*)"
                    };
                    println!("P4 m32 {:?} axis {} {} w {}: Delta k {:.6} w* {:.3} R_x(w) {:.6e} R_x(0) {:.6e} ratio {:.6e} {} v_a {:.6} k_a {:.6}", c.pats[pi].m32, a + 1, arm_name(arm), w, rf.dk, wstar, rw, r0, q, verdict, rf.v_inc, k0[a]);
                    if verdict.starts_with("OUT") {
                        r_out.push(format!("{:?} axis {} {} w {}", c.pats[pi].m32, a + 1, arm_name(arm), w));
                    }
                }
            }
        }
    }
    println!("P4 fraction of the 9 pairs with w >= w*: w = 8: {}/9, w = 16: {}/9", n_cover[0], n_cover[1]);
    println!("BRANCH R {}{}", if r_out.is_empty() { "R-FAST" } else { "R-SLOW" }, if r_out.is_empty() { String::new() } else { format!(": {}", r_out.join(", ")) });
    // ---------------- line RT / P5
    let (mut n_read, mut n_ret, mut n_off) = (0usize, 0usize, 0usize);
    let mut off = Vec::new();
    for row in &rows {
        if row.r.r_near < 1e-4 {
            continue;
        }
        let k0 = c.pats[row.pat].k;
        let table = reflected_roots(k0, row.a).retrace;
        let meas = (row.r.v_refl / row.r.speed_free - 1.0).abs() < 1e-3;
        n_read += 1;
        if meas {
            n_ret += 1;
        }
        if meas != table {
            n_off += 1;
            off.push(format!("{:?} axis {} {} lam {} w {}: |v_refl|/|v_inc| {:.6} (mode ratio {:.6}) table {}", c.pats[row.pat].m32, row.a + 1, arm_name(row.arm), row.lam, row.w, row.r.v_refl / row.r.speed_free, reflected_roots(k0, row.a).ratio, table));
        }
    }
    for &(_, pi) in &pp {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let rf = reflected_roots(k0, a);
            println!("RT table m32 {:?} axis {}: roots {} chosen {:?} |v_refl|/|v_inc| {:.9} retrace {}", c.pats[pi].m32, a + 1, rf.roots.len(), rf.chosen, rf.ratio, rf.retrace);
        }
    }
    println!("P5 runs with R_x >= 1e-4: {}; retracing (measured, |v_refl|/|v_free| within 1e-3): {}; verdicts differing from the root table: {}", n_read, n_ret, n_off);
    for o in &off {
        println!("P5 differs: {}", o);
    }
    let rt = if n_read == 0 {
        "no run above the floor (RT not read)"
    } else if n_off > 0 {
        "RT-OFF (B0)"
    } else if n_ret == n_read {
        "RT-HOLDS"
    } else {
        "RT-MIXED"
    };
    println!("BRANCH RT {}", rt);
    // ---------------- line M / P7 and line E / P8
    let mut m_out = Vec::new();
    let (mut wk, mut ws_, mut wi) = (0.0f64, 0.0f64, 0.0f64);
    for row in rows.iter().filter(|r| matches!(r.arm, WallArm::N | WallArm::Gen(Kind::Flat, 8))) {
        let k0 = c.pats[row.pat].k;
        let (kind, rr) = arm_kind(row.arm);
        let kp = phi_root(kind, rr, row.lam, k0[row.a]);
        let php = phi_prime(kind, rr, row.lam, kp);
        let kin = row.r.k_inside.first().map(|x| x.1).unwrap_or(f64::NAN);
        let dk = (kin - kp).abs();
        let ds = (row.r.speed_in / row.r.speed_free / php - 1.0).abs();
        let refl = reflected_roots(k0, row.a);
        let kpp = refl.chosen.map(|x| x.0).unwrap_or(f64::NAN);
        let ipred = row.r.inside * (kp - k0[row.a]) + if row.r.r_near >= 1e-4 { row.r.r_near * (kpp - k0[row.a]) } else { 0.0 };
        let imeas = row.r.inside * (kin - k0[row.a]) + if row.r.r_near >= 1e-4 { row.r.r_near * (row.r.k_refl - k0[row.a]) } else { 0.0 };
        let di = (imeas - ipred).abs();
        wk = wk.max(dk);
        ws_ = ws_.max(ds);
        wi = wi.max(di);
        if !(dk <= 5e-4 && ds <= 1e-3 && di <= 1e-3) {
            m_out.push(format!("{:?} axis {} {} lam {} w {}: |k_in - k'| {:.2e} speed rel {:.2e} impulse {:.2e}", c.pats[row.pat].m32, row.a + 1, arm_name(row.arm), row.lam, row.w, dk, ds, di));
        }
    }
    println!("P7 (N and G_8^flat, every lam and w): max |k_in - k'| {:.3e} (5e-4), max |speed_in/(phi' speed_free) - 1| {:.3e} (1e-3), max |I - I_pred| {:.3e} (1e-3)", wk, ws_, wi);
    for o in &m_out {
        println!("P7 outside: {}", o);
    }
    println!("BRANCH M {}", if m_out.is_empty() { "M-AGREE" } else { "M-OFF (B0)" });
    // P8: the fixed-energy gain at the packet rows
    let mut e_out = Vec::new();
    for &(_, pi) in &pp {
        let k0 = c.pats[pi].k;
        for a in 0..3 {
            let va = omega_grad(k0).1[a] / 3.0;
            let (c1, _) = c1c2(k0, a, Fault::NONE);
            for &lam in &LADDER {
                let row = find(pi, a, WallArm::N, lam, 0);
                let gain_meas = (row.r.speed_in - row.r.speed_free) / lam;
                let rel = (row.r.speed_in / row.r.speed_free / (1.0 + lam) - 1.0).abs();
                if rel > 1e-3 {
                    e_out.push(format!("{:?} axis {} lam {}: {:.2e}", c.pats[pi].m32, a + 1, lam, rel));
                }
                println!("P8 m32 {:?} axis {} lam {}: fixed-energy gain per unit lam measured {:.6} (|v_a| {:.6}); DRIFT-1 fixed-k along-axis gain c1_a {:.6}; ratio v_a/c1_a {:.4}", c.pats[pi].m32, a + 1, lam, gain_meas, va.abs(), c1[a], va / c1[a]);
            }
        }
    }
    for (m32, a) in [([4usize, 8, 20], 1usize), ([4, 8, 28], 0)] {
        let k = lift_m32(m32);
        let va = omega_grad(k).1[a] / 3.0;
        let (c1, _) = c1c2(k, a, Fault::NONE);
        println!("P8 banked row m32 {:?} axis {}: v_a {:.6} c1_a {:.6} ratio {:.4} (stake 0.433 / 2.10)", m32, a + 1, va, c1[a], va / c1[a]);
    }
    println!("BRANCH E {}{}", if e_out.is_empty() { "E-A6" } else { "E-OFF (B0)" }, if e_out.is_empty() { String::new() } else { format!(": {}", e_out.join(", ")) });
    let _ = PI;
}

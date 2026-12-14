//! Gates LJ3, LJ7 (and the referee's share of LJ4) of `engine/kernel/SPEC_L2_AMEND3.md`: the referee
//! (`holon_kernel_ref::beat2`) with the joint rule, against PRICE-FORM-1's instrument and against exact values.
//!
//! The instrument is `holon-unify/examples/lorentz3c_formula.rs` at `db68ef3e` (`unify/price-form1-run`), which carries the
//! decoupled rule (`Spec`, `spec_dec`, `gen_points_spec`, `radial_of`, `ray_points`, `stream_sum`) and the stencil factor
//! (`steps(ctx, l, fac)`, `derivative(ctx, l, fac)`). It is included by path from a byte copy of that blob
//! (`holon-kernel-ref/pf1_instrument/lorentz3c_formula.rs`, sha256 `08336cb0...49b6`, checked by the gate against the file it reads);
//! nothing in it is changed.
//!
//! usage: gatel2j_ref a | b | lj7 | cal4 | totref <rule> | all  [--plant facbeforeclamp|wg10ulp|innerrmin6|innerweightassoc]
//!   a      LJ3 (a): dir_points at the 48 rules (rmin_k 6, panel 0.25 where the inner table passes 1024, depth <= 6)
//!          against gen_points_spec(spec_dec(..)); the point under fac = 1, 1/2, 1/4, 1/8 against derivative(ctx, l, fac)
//!          at the point2 script's points; channels 4, 5, 6 of cal_dir against the instrument's functions summed over
//!          one direction's ray_points
//!   b      LJ3 (b): for rmin_k = 3, 4, 5 the structure (npan, the inner edges, the wedge bit-equal to the rmin_k = 6
//!          rule's, channel 4 over all directions at depth 6 against the volume difference), channels 0..3 in kernel mode
//!          against platform mode at the cal script's directions
//!   lj7    LJ7: row C (m, 10, 0.125, 10, m, 10, 5, 2), m = 15 and 18, on P, channels 0, 1, 2 by the host rule, the 1/8
//!          Richardson against the exact values (kernel mode)
//!   cal4   LJ4's calibration rows on the referee (kernel mode): channel 6 and 4 at (m, 6, 0.25, 6, m, 6, 6, 0), m = 9, 12, 15, 18
//!   parts  <out> <m> <ng> <panel> <ngi> <mw> <ngw> <rk> <fk>: every direction's 24 partials and 8 CAL values (kernel
//!          mode) on P, written as binary (33 f64 a direction: 24 PART, count, 8 CAL), for LJ1's totals check

#[path = "../pf1_instrument/lorentz3c_formula.rs"]
#[allow(dead_code, unused_imports, unused_variables, unused_mut, clippy::all)]
mod formula;

use holon_kernel_ref::beat2::scripts::{point_points, special_points, G, SEED};
use holon_kernel_ref::beat2::{Beat2, RefPlant, Rule, Trig, RMINS};
use std::f64::consts::PI;

const INSTRUMENT_SHA: &str = "08336cb0acd1023bccda03dd770240fbf09ee413156b214d2d4f6449610349b6";

fn threads() -> usize {
    std::env::var("L2_THREADS").ok().and_then(|v| v.parse().ok()).unwrap_or(16)
}
fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let th = threads();
    let mut out: Vec<Option<T>> = (0..n).map(|_| None).collect();
    let chunk = n.div_ceil(th * 8).max(1);
    let next = std::sync::atomic::AtomicUsize::new(0);
    let slots: Vec<std::sync::Mutex<&mut [Option<T>]>> = out.chunks_mut(chunk).map(std::sync::Mutex::new).collect();
    std::thread::scope(|s| {
        for _ in 0..th {
            s.spawn(|| loop {
                let c = next.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                if c >= slots.len() {
                    break;
                }
                let mut g = slots[c].lock().unwrap();
                for (k, slot) in g.iter_mut().enumerate() {
                    *slot = Some(f(c * chunk + k));
                }
            });
        }
    });
    drop(slots);
    out.into_iter().map(|x| x.unwrap()).collect()
}
fn neumaier(rows: &[Vec<f64>], k: usize) -> Vec<f64> {
    let mut s = vec![0.0f64; k];
    let mut c = vec![0.0f64; k];
    for r in rows {
        for i in 0..k {
            let p = r[i];
            let t = s[i] + p;
            if s[i].abs() >= p.abs() {
                c[i] += (s[i] - t) + p;
            } else {
                c[i] += (p - t) + s[i];
            }
            s[i] = t;
        }
    }
    (0..k).map(|i| s[i] + c[i]).collect()
}
fn referee(trig: Trig, plant: RefPlant) -> Beat2 {
    let mut b = Beat2::with_plant(trig, plant);
    assert_eq!(b.world(0, 0, 0), 1);
    b
}
fn dirs38(b: &Beat2) -> Vec<usize> {
    let nd = b.ndir();
    let l = b.uw.len();
    let mut v = vec![0, 1, l - 1, l, nd / 2, nd - 1];
    let mut g = G::new(SEED);
    for _ in 0..32 {
        v.push(((g.g() * nd as f64).floor() as usize).min(nd - 1));
    }
    v
}

/// The 48 rules (the same list as pinl2.rs's `rules48`).
fn rules48() -> Vec<(String, Rule)> {
    let mut v = Vec::new();
    for m in [9, 12, 15, 18, 21] {
        v.push((format!("A{m}"), Rule::eight(m, 6, 0.25, 6, m, 6, 6, 0)));
    }
    for m in [9, 12, 15, 18, 21] {
        v.push((format!("B{m}"), Rule::eight(m, 8, 0.25, 12, m, 8, 5, 1)));
    }
    for m in [12, 15, 18, 21] {
        v.push((format!("C{m}"), Rule::eight(m, 10, 0.125, 10, m, 10, 5, 2)));
    }
    for m in [12, 15, 18] {
        v.push((format!("Abase{m}"), Rule::eight(m, 6, 0.25, 6, m, 6, 5, 0)));
    }
    for k in [3, 4] {
        v.push((format!("CORE1_r{k}"), Rule::eight(12, 6, 0.125, 10, 12, 6, k, 0)));
    }
    for k in [3, 4, 5] {
        v.push((format!("CORE4a_r{k}"), Rule::eight(12, 6, 0.125, 10, 12, 6, k, 2)));
    }
    for k in [3, 4, 5] {
        v.push((format!("CORE4b_r{k}"), Rule::eight(12, 6, 0.25, 16, 12, 6, k, 2)));
    }
    for f in [1, 2, 3] {
        v.push((format!("ST_f{f}"), Rule::eight(12, 6, 0.25, 6, 12, 6, 5, f)));
    }
    for (p, g) in [(0.25, 8), (0.25, 12), (0.25, 16), (0.125, 6), (0.125, 10)] {
        v.push((format!("IN_{p}_{g}"), Rule::eight(12, 6, p, g, 12, 6, 5, 0)));
    }
    for m in [12, 15, 18] {
        v.push((format!("DIR8_{m}"), Rule::eight(m, 8, 0.25, 6, m, 6, 5, 0)));
    }
    for m in [15, 18] {
        v.push((format!("DIR10_{m}"), Rule::eight(m, 10, 0.25, 6, m, 6, 5, 0)));
    }
    for m in [12, 15, 18] {
        v.push((format!("W8_{m}"), Rule::eight(m, 6, 0.25, 6, m, 8, 5, 0)));
    }
    for m in [15, 18] {
        v.push((format!("W10_{m}"), Rule::eight(m, 6, 0.25, 6, m, 10, 5, 0)));
    }
    v.push(("SPLIT_18_15".into(), Rule::eight(18, 6, 0.25, 6, 15, 6, 5, 0)));
    v.push(("SPLIT_15_18".into(), Rule::eight(15, 6, 0.25, 6, 18, 6, 5, 0)));
    v.push(("PF1_coarse".into(), Rule::eight(9, 5, 0.25, 6, 15, 6, 6, 0)));
    v.push(("PF1_refined".into(), Rule::eight(9, 5, 0.125, 8, 15, 8, 6, 0)));
    v.push(("PF1_dir8".into(), Rule::eight(12, 8, 0.25, 6, 12, 6, 6, 0)));
    assert_eq!(v.len(), 48);
    v
}
fn npan_of(panel: f64, rk: i32) -> usize {
    ((0.0 - RMINS[(rk - 3) as usize].ln()) / panel).ceil() as usize
}
/// LJ3 (a)'s reduction: rmin_k 6; panel 0.25 where the inner table passes 1024; depth min(m, 6) on both.
fn reduce(r: &Rule) -> Rule {
    let mut q = *r;
    q.rmin_k = 6;
    if npan_of(q.panel, 6) * q.ng_in > 1024 {
        q.panel = 0.25;
    }
    q.m_dir = q.m_dir.min(6);
    q.m_w = q.m_w.min(6);
    q
}
fn bits_eq(a: &[f64], b: &[f64]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(x, y)| x.to_bits() == y.to_bits())
}

// ---------------------------------------------------------------------- LJ3 (a)

fn gate_a(plant: RefPlant) -> bool {
    let mut ok = true;
    let ctx = formula::make_ctx("P", None, false, None);
    // (i) dir_points against gen_points_spec, at the 48 rules reduced (each distinct reduced rule once)
    let mut seen: Vec<Rule> = Vec::new();
    for (name, r) in rules48() {
        let q = reduce(&r);
        let key = Rule { fac_k: 0, ..q };
        if seen.contains(&key) {
            continue;
        }
        seen.push(key);
        let mut b = referee(Trig::Platform, plant);
        assert_eq!(b.rule2(q), 1, "{name}");
        let spec = formula::spec_dec(q.m_dir, q.ng_dir, q.panel, q.ng_in, q.m_w, q.ng_w, &ctx.pl);
        let t0 = std::time::Instant::now();
        let pts = formula::gen_points_spec(&ctx, &spec);
        let nd = b.ndir();
        let nr = b.nrad();
        let bb = &b;
        let pr = &pts;
        let bad: Vec<usize> = par(nd, |d| {
            let mine = bb.dir_points(d).unwrap();
            let mut nb = 0;
            for (k, (l, w, t)) in mine.iter().enumerate() {
                let p = &pr[d * nr + k];
                if !(bits_eq(l, &p.l) && w.to_bits() == p.w.to_bits() && *t == p.tag) {
                    nb += 1;
                }
            }
            nb
        });
        let nbad: usize = bad.iter().sum();
        let len_ok = pts.len() == nd * nr;
        ok &= nbad == 0 && len_ok;
        println!(
            "LJ3a dir_points {name:>12} reduced to ({},{},{},{},{},{},6): {} directions x {} points = {} (instrument {}): {} differ  {}  [{:.0} s]",
            q.m_dir, q.ng_dir, q.panel, q.ng_in, q.m_w, q.ng_w, nd, nr, nd * nr, pts.len(), nbad,
            if nbad == 0 && len_ok { "PASS" } else { "FAIL" }, t0.elapsed().as_secs_f64()
        );
    }
    // (ii) the point under fac at the point2 script's points, every world of the script
    let mut clamp = 0usize;
    let mut npt = 0usize;
    for (name, kind, mask) in [("P", 0, 0x00), ("d6", 0, 0x08), ("d7", 0, 0x14), ("d9", 0, 0x55)] {
        let ictx = formula::make_ctx(name, None, false, None);
        let mut b = Beat2::with_plant(Trig::Platform, plant);
        assert_eq!(b.world(kind, mask, 0), 1);
        assert_eq!(b.level(1), 1);
        let mut pts = point_points(&b, SEED, 64);
        pts.extend(special_points());
        for fk in 0..=3 {
            let fac = [1.0, 0.5, 0.25, 0.125][fk as usize];
            assert_eq!(b.rule2(Rule::eight(6, 4, 1.0, 4, 6, 4, 6, fk)), 1);
            let bb = &b;
            let ic = &ictx;
            let res: Vec<(bool, bool)> = par(pts.len(), |i| {
                let l = pts[i];
                let mine = bb.point(l);
                let (a, bj) = formula::derivative(ic, l, fac);
                let (hz, hp) = formula::steps(ic, l, fac);
                let g = [a + bj[0], a + bj[1], a + bj[2]];
                let same = bits_eq(&mine.v[0..3], &g) && mine.hz.to_bits() == hz.to_bits() && mine.hp.to_bits() == hp.to_bits();
                let (hz1, hp1) = formula::steps(ic, l, 1.0);
                let bound = hz1 == 1e-13 || hz1 == 0.02 || hp1 == 1e-12 || hp1 == 0.02;
                (same, bound)
            });
            let nbad = res.iter().filter(|r| !r.0).count();
            if fk > 0 {
                clamp += res.iter().filter(|r| r.1).count();
                npt += res.len();
            }
            ok &= nbad == 0;
            println!("LJ3a point {name} fac {fac}: {} points, {nbad} differ from derivative(ctx, l, fac) and steps  {}", res.len(), if nbad == 0 { "PASS" } else { "FAIL" });
        }
    }
    println!("LJ3a point: {clamp} of {npt} points (fac < 1) have hz or hp on a clamp (JP1 needs some)");
    // (iii) channels 4, 5, 6 of cal_dir against the instrument's functions over one direction's ray_points
    let pj = PI / ctx.j;
    for (name, r) in [
        ("A9", Rule::eight(9, 6, 0.25, 6, 9, 6, 6, 0)),
        ("A15", Rule::eight(15, 6, 0.25, 6, 15, 6, 6, 0)),
        ("B9@rmin6", Rule::eight(9, 8, 0.25, 12, 9, 8, 6, 1)),
        ("B15@rmin6", Rule::eight(15, 8, 0.25, 12, 15, 8, 6, 1)),
        ("C9@rmin6,0.25", Rule::eight(9, 10, 0.25, 10, 9, 10, 6, 2)),
        ("C15@rmin6,0.25", Rule::eight(15, 10, 0.25, 10, 15, 10, 6, 2)),
    ] {
        let mut b = referee(Trig::Platform, plant);
        assert_eq!(b.rule2(r), 1);
        let spec = formula::spec_dec(r.m_dir, r.ng_dir, r.panel, r.ng_in, r.m_w, r.ng_w, &ctx.pl);
        let rd = formula::radial_of(&ctx, &spec);
        let uw = formula::rule_1d(r.m_dir, r.ng_dir, false);
        let l = uw.len();
        let mut nbad = 0;
        let ds = dirs38(&b);
        for &d in &ds {
            let (cal, _) = b.cal_dir(d as i64);
            let (iv, iu, rr) = (d % l, (d / l) % l, d / (l * l));
            let (u, wu, _, _) = uw[iu];
            let (v, wv, _, _) = uw[iv];
            let (n, wo) = formula::pyramid_dir(rr / 2, if rr % 2 == 0 { -1.0 } else { 1.0 }, u, wu, v, wv);
            let mut tot = [0.0f64; 3];
            formula::ray_points(&ctx, n, wo, &rd, &mut |p| {
                let lv = p.l;
                let r2 = lv[0] * lv[0] + lv[1] * lv[1] + lv[2] * lv[2];
                let d2 = (lv[0] - pj).powi(2) + lv[1] * lv[1] + lv[2] * lv[2];
                let vals = [1.0, 1.0 / (r2 + 0.01), 1.0 / d2];
                for k in 0..3 {
                    tot[k] += p.w * vals[k];
                }
            });
            if !bits_eq(&cal[4..7], &tot) {
                nbad += 1;
            }
        }
        ok &= nbad == 0;
        println!("LJ3a cal channels 4, 5, 6 at {name}: {} directions, {nbad} differ from the instrument's sums over ray_points  {}", ds.len(), if nbad == 0 { "PASS" } else { "FAIL" });
    }
    println!("GATE LJ3a {}", if ok { "PASS" } else { "FAIL" });
    ok
}

// ---------------------------------------------------------------------- LJ3 (b)

fn gate_b(plant: RefPlant) -> bool {
    let mut ok = true;
    let mut seen: Vec<Rule> = Vec::new();
    for (name, r) in rules48() {
        if r.rmin_k == 6 {
            continue;
        }
        let q = Rule { m_dir: 6, m_w: 6, fac_k: 0, ..r };
        if seen.contains(&q) {
            continue;
        }
        seen.push(q);
        let mut b = referee(Trig::Platform, plant);
        if b.rule2(q) != 1 {
            ok = false;
            println!("LJ3b {name:>12} at depth 6 (rmin 1e-{}): the referee refuses the rule  FAIL", q.rmin_k);
            continue;
        }
        let mut b6 = referee(Trig::Platform, plant);
        // the rmin_k = 6 rule; where its inner table would pass 1024 its panel is set to 0.25, as LJ3 (a) does (the wedge
        // reads neither the panel nor ng_in, and the inner volume is integrated to rounding by either inner rule)
        let mut q6 = Rule { rmin_k: 6, ..q };
        if npan_of(q6.panel, 6) * q6.ng_in > 1024 {
            q6.panel = 0.25;
        }
        let refused6 = b6.rule2(q6) == 0;
        // npan and the edges, recomputed here: u0 = -k ln 10
        let rk = q.rmin_k;
        let u0g = -(rk as f64) * std::f64::consts::LN_10;
        let npg = ((0.0 - u0g) / q.panel).ceil() as usize;
        let mut msgs = Vec::new();
        if b.npan != npg {
            msgs.push(format!("npan {} recomputed {npg}", b.npan));
        }
        if (b.u0 - u0g).abs() > 1e-14 {
            msgs.push(format!("u0 {} recomputed {u0g}", b.u0));
        }
        for (i, (rr, _)) in b.rin.iter().enumerate() {
            let ip = i / q.ng_in;
            let ea = (u0g + (0.0 - u0g) * ip as f64 / npg as f64).exp();
            let eb = (u0g + (0.0 - u0g) * (ip + 1) as f64 / npg as f64).exp();
            if !(*rr >= ea * (1.0 - 1e-12) && *rr <= eb * (1.0 + 1e-12)) {
                msgs.push(format!("RIN r[{i}] = {rr} outside [{ea}, {eb}]"));
                break;
            }
        }
        // the wedge points bit-equal to the rmin_k = 6 rule's, and channel 4 over every direction
        let (vk, v6, wedge_bad) = if refused6 {
            (f64::NAN, f64::NAN, 0)
        } else {
            let nd = b.ndir();
            let (bk, b6r) = (&b, &b6);
            let rows: Vec<(Vec<f64>, Vec<f64>, bool)> = par(nd, |d| {
                let mut c1 = bk.clone();
                let mut c2 = b6r.clone();
                let (ck, _) = c1.cal_dir(d as i64);
                let (c6, _) = c2.cal_dir(d as i64);
                let wk: Vec<_> = bk.dir_points(d).unwrap().into_iter().filter(|p| p.2 == 2).collect();
                let w6: Vec<_> = b6r.dir_points(d).unwrap().into_iter().filter(|p| p.2 == 2).collect();
                let same = wk.len() == w6.len() && wk.iter().zip(&w6).all(|(a, c)| bits_eq(&a.0, &c.0) && a.1.to_bits() == c.1.to_bits());
                (vec![ck[4]], vec![c6[4]], same)
            });
            let vk = neumaier(&rows.iter().map(|r| r.0.clone()).collect::<Vec<_>>(), 1)[0];
            let v6 = neumaier(&rows.iter().map(|r| r.1.clone()).collect::<Vec<_>>(), 1)[0];
            (vk, v6, rows.iter().filter(|r| !r.2).count())
        };
        let rmin = RMINS[(rk - 3) as usize];
        let want = (4.0 * PI / 3.0) * (1e-18 - rmin * rmin * rmin);
        let dv = (vk - v6) - want;
        if refused6 {
            msgs.push("the rmin_k = 6 rule refuses at this panel (inner table > 1024): wedge and volume not compared".into());
        } else {
            if wedge_bad > 0 {
                msgs.push(format!("{wedge_bad} directions' wedge points differ from the rmin_k = 6 rule's"));
            }
            if !(dv.abs() <= 1e-12) {
                msgs.push(format!("volume difference off by {dv:.3e} (bar 1e-12)"));
            }
        }
        let fail = msgs.iter().any(|m| !m.starts_with("the rmin_k = 6 rule refuses"));
        ok &= !fail;
        println!(
            "LJ3b {name:>12} at depth 6 (rmin 1e-{rk}): npan {} (recomputed {npg}); vol {vk:.15} - vol(rmin 1e-6, panel {}) {v6:.15} - (4 pi/3)(1e-18 - rmin^3) = {dv:.3e}  {}{}",
            b.npan, q6.panel, if fail { "FAIL" } else { "PASS" }, if msgs.is_empty() { String::new() } else { format!(" [{}]", msgs.join("; ")) }
        );
    }
    // channels 0 .. 3, kernel mode against platform mode, at the cal script's directions
    let mut worst = 0.0f64;
    let mut nbits = 0usize;
    let mut ntot = 0usize;
    for m in [9usize, 15] {
        for r in [Rule::eight(m, 6, 0.25, 6, m, 6, 6, 0), Rule::eight(m, 8, 0.25, 12, m, 8, 5, 1), Rule::eight(m, 10, 0.125, 10, m, 10, 5, 2)] {
            let mut bp = referee(Trig::Platform, plant);
            let mut bk = referee(Trig::Kernel, plant);
            assert_eq!(bp.rule2(r), 1);
            assert_eq!(bk.rule2(r), 1);
            for d in dirs38(&bp) {
                let (cp, _) = bp.cal_dir(d as i64);
                let (ck, _) = bk.cal_dir(d as i64);
                for k in 0..4 {
                    ntot += 1;
                    if cp[k].to_bits() == ck[k].to_bits() {
                        nbits += 1;
                    }
                    worst = worst.max((cp[k] - ck[k]).abs() / cp[k].abs().max(1.0));
                }
            }
        }
    }
    let okm = worst <= 1e-13;
    ok &= okm;
    println!("LJ3b channels 0..3 kernel mode against platform mode: worst {worst:.3e} of max(1,|v|) (bar 1e-13); {nbits} of {ntot} values equal in bits  {}", if okm { "PASS" } else { "FAIL" });
    println!("GATE LJ3b {}", if ok { "PASS" } else { "FAIL" });
    ok
}

// ---------------------------------------------------------------------- LJ7, LJ4's calibration rows, LJ1's referee partials

fn cal_totals(r: Rule, plant: RefPlant) -> Vec<f64> {
    let mut b = referee(Trig::Kernel, plant);
    assert_eq!(b.rule2(r), 1);
    let nd = b.ndir();
    let bb = &b;
    let rows: Vec<Vec<f64>> = par(nd, |d| {
        let mut c = bb.clone();
        let (cal, k) = c.cal_dir(d as i64);
        assert!(k > 0, "direction {d} returned {k}");
        cal.to_vec()
    });
    neumaier(&rows, 8)
}
/// J = Int_0^(pi/4) ln(1 + sec^2 phi) d phi by composite Gauss-Legendre (order 16) on n panels.
fn j_by(npan: usize) -> f64 {
    let (x, w) = holon_unify::lorentz::gauss_legendre(16);
    let h = (PI / 4.0) / npan as f64;
    let mut s = 0.0;
    for i in 0..npan {
        let a = i as f64 * h;
        for q in 0..16 {
            let p = a + 0.5 * h * (x[q] + 1.0);
            let c = p.cos();
            s += 0.5 * h * w[q] * (1.0 + 1.0 / (c * c)).ln();
        }
    }
    s
}
fn gate_lj7(plant: RefPlant) -> bool {
    let t15 = cal_totals(Rule::eight(15, 10, 0.125, 10, 15, 10, 5, 2), plant);
    let t18 = cal_totals(Rule::eight(18, 10, 0.125, 10, 18, 10, 5, 2), plant);
    let rich = |k: usize| t18[k] + (t18[k] - t15[k]) / 7.0;
    let (ja, jb) = (j_by(64), j_by(128));
    let exact0 = 48.0 * (4.0f64 / 3.0).ln();
    let exact2 = 48.0 * jb;
    let (r0, r1, r2) = (rich(0), rich(1), rich(2));
    let ok0 = (r0 - exact0).abs() <= 1e-8 * exact0;
    let ok1 = r1.abs() <= 1e-8;
    let ok2 = (r2 - exact2).abs() <= 1e-8 * exact2;
    println!("LJ7 J = {jb:.16} (64 and 128 panels agree to {:.1e}); 48 J = {exact2:.12}", (ja - jb).abs());
    for (k, t) in [(15, &t15), (18, &t18)] {
        println!("LJ7 T({k}) channels 0..3: {:.12} {:+.6e} {:.12} {:.12}  (volume {:.10})", t[0], t[1], t[2], t[3], t[4]);
    }
    println!("LJ7 channel 0: R = {r0:.12}, exact 48 ln(4/3) = {exact0:.12}, |R - exact| / exact = {:.3e} (bar 1e-8)  {}", (r0 - exact0).abs() / exact0, if ok0 { "PASS" } else { "FAIL" });
    println!("LJ7 channel 1: R = {r1:+.3e} (bar 1e-8 from zero)  {}", if ok1 { "PASS" } else { "FAIL" });
    println!("LJ7 channel 2: R = {r2:.12}, exact 48 J = {exact2:.12}, |R - exact| / exact = {:.3e} (bar 1e-8)  {}", (r2 - exact2).abs() / exact2, if ok2 { "PASS" } else { "FAIL" });
    let e3 = exact0 + 24e-3 * ((8.0 / 3.0) * (3f64.sqrt() - 3.0 * 2f64.sqrt() + 3.0) - (4.0 / 3.0) * (1.0 / 3f64.sqrt() - 2f64.sqrt() + 1.0));
    println!("LJ7 channel 3 (reported): R = {:.12}, exact {e3:.12}, relative {:.3e}", rich(3), (rich(3) - e3).abs() / e3);
    let ok = ok0 && ok1 && ok2;
    println!("GATE LJ7 (referee, kernel mode) {}", if ok { "PASS" } else { "FAIL" });
    ok
}
fn gate_cal4() -> bool {
    let want = [6.719864131756, 6.719985124956, 6.720000248328, 6.720002138725];
    let mut ok = true;
    for (i, m) in [9usize, 12, 15, 18].into_iter().enumerate() {
        let t = cal_totals(Rule::eight(m, 6, 0.25, 6, m, 6, 6, 0), RefPlant::None);
        let o6 = (t[6] - want[i]).abs() <= 1e-10;
        let o4 = (t[4] - 4.9596831808).abs() <= 1e-9;
        ok &= o6 && o4;
        println!("LJ4 cal m = {m}: channel 6 {:.12} (record {:.12}, diff {:.2e}, bar 1e-10) channel 4 {:.10} (diff {:.2e}, bar 1e-9)  {}",
            t[6], want[i], t[6] - want[i], t[4], t[4] - 4.9596831808, if o6 && o4 { "PASS" } else { "FAIL" });
    }
    println!("LJ4 calibration rows (referee, kernel mode) {}", if ok { "PASS" } else { "FAIL" });
    ok
}
fn parts(args: &[String]) {
    let out = &args[0];
    let a: Vec<f64> = args[1..9].iter().map(|s| s.parse().unwrap()).collect();
    let r = Rule::eight(a[0] as usize, a[1] as usize, a[2], a[3] as usize, a[4] as usize, a[5] as usize, a[6] as i32, a[7] as i32);
    let mut b = referee(Trig::Kernel, RefPlant::None);
    assert_eq!(b.rule2(r), 1);
    let nd = b.ndir();
    let bb = &b;
    let t0 = std::time::Instant::now();
    let rows: Vec<Vec<f64>> = par(nd, |d| {
        let mut c = bb.clone();
        let (p, k) = c.dir(d as i64);
        let (cal, kc) = c.cal_dir(d as i64);
        assert_eq!(k, kc);
        let mut v = p.to_vec();
        v.push(k as f64);
        v.extend_from_slice(&cal);
        v
    });
    let mut bytes = Vec::with_capacity(nd * 33 * 8);
    for r in &rows {
        for x in r {
            bytes.extend_from_slice(&x.to_bits().to_le_bytes());
        }
    }
    std::fs::write(out, bytes).unwrap();
    println!("parts: {nd} directions written to {out} in {:.0} s", t0.elapsed().as_secs_f64());
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let plant = match args.iter().position(|a| a == "--plant").map(|i| args[i + 1].as_str()) {
        None => RefPlant::None,
        Some("facbeforeclamp") => RefPlant::FacBeforeClamp,
        Some("wg10ulp") => RefPlant::Wg10Ulp,
        Some("innerrmin6") => RefPlant::InnerRmin6,
        Some("innerweightassoc") => RefPlant::InnerWeightAssoc,
        Some("cal1first") => RefPlant::CalC1First,
        Some("caldq3") => RefPlant::CalDq3,
        Some(p) => panic!("unknown plant {p}"),
    };
    let here = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("pf1_instrument/lorentz3c_formula.rs");
    let sha = std::process::Command::new("sha256sum").arg(&here).output().map(|o| String::from_utf8_lossy(&o.stdout).to_string()).unwrap_or_default();
    println!("instrument: {} (sha256 {}; db68ef3e's blob {INSTRUMENT_SHA}: {})", here.display(), sha.split_whitespace().next().unwrap_or("?"),
        if sha.starts_with(INSTRUMENT_SHA) { "equal" } else { "DIFFERENT" });
    if plant != RefPlant::None {
        println!("PLANT {plant:?} installed in the referee");
    }
    let mode = args.first().map(|s| s.as_str()).unwrap_or("all");
    let ok = match mode {
        "a" => gate_a(plant),
        "b" => gate_b(plant),
        "lj7" => gate_lj7(plant),
        "cal4" => gate_cal4(),
        "parts" => {
            parts(&args[1..]);
            true
        }
        _ => {
            let a = gate_a(plant);
            let b = gate_b(plant);
            a && b
        }
    };
    std::process::exit(if ok { 0 } else { 1 });
}

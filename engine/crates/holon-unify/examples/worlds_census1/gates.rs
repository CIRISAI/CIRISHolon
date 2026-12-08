//! The gates of the stake (section "Gates"): each is a function of the fault switches, so a plant can be installed and the gate it must trip run on its own.
//! `gates` runs them all on the clean instrument and writes `gates.txt` (`GATE <tag> PASS|FAIL|SKIP <detail>`); a FAIL is branch B0.

use crate::faults::Faults;
use crate::formula;
use crate::stage0::{self, cut_f, w4a, w4b_places, weights_from_f, w5_list, w5_ok, w1a_world};
use crate::stage1::{self, band};
use crate::util::*;
use holon_closure::held_reads as hr;
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

#[derive(Clone, Debug, PartialEq)]
pub enum St {
    Pass,
    Fail,
    Skip,
}

#[derive(Clone, Debug)]
pub struct G {
    pub tag: &'static str,
    pub st: St,
    pub detail: String,
}

fn g(tag: &'static str, ok: bool, detail: String) -> G {
    G { tag, st: if ok { St::Pass } else { St::Fail }, detail }
}


pub fn base_cuts() -> Vec<Cut> {
    enumerate_cuts(12)
}

fn maxabs(v: &[f64]) -> f64 {
    v.iter().fold(0.0f64, |a, x| a.max(x.abs()))
}

fn banked_four() -> [(u8, fn() -> Vec<Sub>); 4] {
    [(0x00, beat_list), (0x08, || beat_split_list(6)), (0x14, || beat_split_list(7)), (0x55, || beat_split_list(9))]
}

/// G-COUNT.
pub fn g_count(f: &Faults) -> G {
    let exp_cuts = [1usize, 8, 29, 64, 99, 120, 127, 128];
    let exp_c = [5usize, 47, 194, 474, 789, 999, 1076, 1088];
    let exp_r = [4usize, 39, 165, 410, 690, 879, 949, 960];
    let mut cuts = Vec::new();
    let mut cs = Vec::new();
    let mut rs = Vec::new();
    for n in 5..=12 {
        let mut cl = enumerate_cuts(n);
        if f.enum_dup {
            cl.insert(0, Cut(0));
        }
        cuts.push(cl.len());
        if f.enum_dup || f.enum_raw {
            let per = |c: &Cut| if f.enum_raw { 3 * c.m() } else { offset_classes(*c).len() };
            cs.push(cl.iter().map(per).sum::<usize>());
            rs.push(cl.iter().map(|c| per(c) - 1).sum::<usize>());
        } else {
            cs.push(enumerate_worlds(n, Kind::C).len());
            rs.push(enumerate_worlds(n, Kind::R).len());
        }
    }
    let e = refinement_edges(9);
    let pairs: usize = e.iter().map(|(c, _, _)| c.m()).sum();
    let pal = |n: usize| enumerate_cuts(n).into_iter().filter(|c| c.is_palindromic()).count();
    let ok = cuts == exp_cuts && cs == exp_c && rs == exp_r && e.len() == 294 && pairs == 2142 && (pal(12), pal(9), pal(8)) == (16, 11, 8);
    g("G-COUNT", ok, format!("cuts {cuts:?}; kind C {cs:?}; kind R new {rs:?}; edges {}; pairs {pairs}; palindromic {} {} {}", e.len(), pal(12), pal(9), pal(8)))
}

/// G-LIST.
pub fn g_list(f: &Faults) -> G {
    let mut bad = Vec::new();
    for cut in base_cuts() {
        let cl = beat_cut_list_plant(cut, 0, Kind::C, &f.cut);
        let m = cut.m();
        let fc = frame_count(&cl.list);
        let mut per = vec![0.0f64; fc.max(1)];
        let mut cnt = vec![0usize; fc.max(1)];
        let mut h = [0.0f64; 3];
        for s in &cl.list {
            per[s.frame.min(fc.max(1) - 1)] += s.alpha;
            cnt[s.frame.min(fc.max(1) - 1)] += 1;
            h[s.axis] += s.alpha;
        }
        let ok = cl.list.len() == 3 * m && fc == 3 && cnt.iter().all(|&c| c == m) && per.iter().all(|x| (x - 3.0).abs() < 1e-12) && h.iter().all(|x| (x - 3.0).abs() < 1e-12);
        if !ok {
            bad.push(format!("{:02x}(len {} m {m})", cut.0, cl.list.len()));
        }
    }
    let mut same = true;
    let mut det = String::new();
    for (c, ctor) in banked_four() {
        let a = beat_cut_list_plant(Cut(c), 0, Kind::C, &f.cut).list;
        let b = ctor();
        let eq = a == b;
        same &= eq;
        det += &format!(" {:02x}:{}", c, if eq { "=" } else { "differs" });
    }
    g("G-LIST", bad.is_empty() && same, format!("{} cuts off the form {:?}; banked lists equal entry for entry:{det}", bad.len(), &bad[..bad.len().min(4)]))
}

/// G-U (also K1).
pub fn g_u(f: &Faults) -> G {
    let p = beat_list();
    let ks = fixed_k(0xbea7, 1000, 3.1);
    let mut worst = 0.0f64;
    let mut wc = 0u8;
    for cut in base_cuts() {
        let l = beat_cut_list_plant(cut, 0, Kind::C, &f.cut).list;
        let d = ks.iter().map(|&k| maxnorm(walk_matrix(&l, k).sub(walk_matrix(&p, k)))).fold(0.0, f64::max);
        if d > worst {
            worst = d;
            wc = cut.0;
        }
    }
    g("G-U", worst < 1e-14, format!("max |U_cut - U_P| over 128 cuts and 1000 k: {worst:.2e} at cut {wc:02x} (bar 1e-14)"))
}

/// G-OFF: both kinds, every world with `m <= 12`.
pub fn g_off(f: &Faults) -> G {
    let p = beat_list();
    let ks = fixed_k(0xbea9, 100, 3.1);
    let mut worlds = enumerate_worlds(12, Kind::C);
    worlds.extend(enumerate_worlds(12, Kind::R));
    let res = hr::par_map(&worlds, nthreads(), |&w| {
        let base = beat_cut_list_plant(w.cut, 0, Kind::C, &f.cut);
        let cl = beat_cut_list_plant(w.cut, w.o, w.kind, &f.cut);
        let (mut du, mut ds) = (0.0f64, 0.0f64);
        for &k in &ks {
            let u_o = walk_matrix(&cl.list, k);
            let u = walk_matrix(&base.list, k);
            let v = walk_matrix(&base.list[..w.o], k);
            du = du.max(maxnorm(u_o.sub(v.adj().mul(u).mul(v))));
            ds = ds.max((vs_of(u_o).1 - vs_of(walk_matrix(&p, k)).1).abs());
        }
        let m = w.cut.m();
        // `o` and `o + m` equal after relabel: the base list rotated by `o + m` has the sub-step sequence of the one rotated by `o`
        let n = base.list.len();
        // one frame later is the same list with the axes relabelled by the fixed cyclic permutation `a -> a + 1` (the frames are `F(o0,o1,o2)` then `F(o1,o2,o0)`, as in `shift_invariant`)
        let rot = |s: usize| -> Vec<(usize, f64)> { (0..n).map(|i| (base.list[(i + s) % n].axis, base.list[(i + s) % n].alpha)).collect() };
        let (ra, rb) = (rot(w.o), rot(w.o + m));
        let rel = ra.iter().zip(&rb).all(|(a, b)| a.1 == b.1 && (b.0 + 1) % 3 == a.0);
        (du, ds, shift_invariant(&cl.list, &cl.slots), rel)
    });
    let du = res.iter().map(|r| r.0).fold(0.0, f64::max);
    let ds = res.iter().map(|r| r.1).fold(0.0, f64::max);
    let nshift = res.iter().filter(|r| !r.2).count();
    let nrel = res.iter().filter(|r| !r.3).count();
    g("G-OFF", du < 1e-14 && ds < 1e-13 && nshift == 0 && nrel == 0, format!("{} worlds: max |U_o - V^-1 U V| {du:.2e} (bar 1e-14), max |s_o - s_P| {ds:.2e} (bar 1e-13); not shift-invariant {nshift}; o and o+m unequal {nrel}", worlds.len()))
}

/// G-SLOTS.
pub fn g_slots(f: &Faults) -> G {
    let mut bad = Vec::new();
    let mut n = 0usize;
    for kind in [Kind::C, Kind::R] {
        for w in enumerate_worlds(12, kind) {
            n += 1;
            let cl = beat_cut_list_plant(w.cut, w.o, w.kind, &f.cut);
            let m = w.cut.m();
            let n3 = 3 * m;
            let mut d: Vec<usize> = cl.slots.iter().map(|s| s % n3).collect();
            d.sort();
            d.dedup();
            let want: Vec<usize> = match kind {
                Kind::C => vec![0, m, 2 * m],
                Kind::R => {
                    let j = (m - w.o % m) % m;
                    vec![j, j + m, j + 2 * m]
                }
            };
            if cl.slots.len() != 3 || d.len() != 3 || cl.slots != want {
                bad.push(w.name());
            }
        }
    }
    let mut neq = 0usize;
    for cut in base_cuts() {
        let a = beat_cut_list_plant(cut, 0, Kind::C, &f.cut);
        let b = beat_cut_list_plant(cut, 0, Kind::R, &f.cut);
        if a.list != b.list || a.slots != b.slots {
            neq += 1;
        }
    }
    g("G-SLOTS", bad.is_empty() && neq == 0, format!("{n} worlds: {} with slots off the rule {:?}; the two kinds differ at o = 0 in {neq} cuts", bad.len(), &bad[..bad.len().min(4)]))
}

/// G-WRAP: the frame-resolved Ward residual on every kind R world of every cut with `m <= 9`, the wrapped frame included.
pub fn g_wrap(f: &Faults) -> G {
    let ks = fixed_k(0x3a4d, 6, 3.1);
    let qs = fixed_k(0x3a4e, 6, 1.0);
    let gauges: [[f64; 4]; 4] = [[0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0], [0.3, 1.1, -0.7, 0.45]];
    let mut worst = 0.0f64;
    let mut bad = Vec::new();
    let mut n = 0usize;
    for cut in enumerate_cuts(9) {
        for o in 0..cut.m() {
            n += 1;
            let cl = beat_cut_list_plant(cut, o, Kind::R, &f.cut);
            if frame_count(&cl.list) != 3 || cl.slots.len() != 3 {
                bad.push(format!("Rc{:02x}o{o}(frames {})", cut.0, frame_count(&cl.list)));
                continue;
            }
            for i in 0..ks.len() {
                for c in gauges {
                    worst = worst.max(ward_residual_frames(&cl.list, qs[i], ks[i], c));
                }
            }
        }
    }
    g("G-WRAP", worst < 1e-12 && bad.is_empty(), format!("{n} kind R worlds (m <= 9): max frame-resolved Ward residual {worst:.2e} (bar 1e-12); {} lists whose frame count is not 3 {:?}", bad.len(), &bad[..bad.len().min(3)]))
}

/// G-V.
pub fn g_v(f: &Faults) -> G {
    let mut least = f64::INFINITY;
    let mut soft = 0.0f64;
    let mut lc = 0u8;
    for cut in base_cuts().into_iter().filter(|c| c.0 != 0) {
        let l = beat_cut_list_plant(cut, 0, Kind::C, &f.cut).list;
        let (vmin, vsoft, _) = formula::gv_check(&l);
        if vmin < least {
            least = vmin;
            lc = cut.0;
        }
        soft = soft.max(vsoft);
    }
    g("G-V", least > 1e-3 && soft < 1e-9, format!("127 cuts: least block-summed vertex difference {least:.3e} at {lc:02x} (bar > 1e-3); largest at q = 1e-6 {soft:.2e} (bar < 1e-9)"))
}

/// G-K: K2, K3, K5, K6.
pub fn g_k(f: &Faults, opt: &Opt) -> G {
    let ks = fixed_k(0xbea7, 1000, 3.1);
    let qs = fixed_k(0xbea8, 1000, 1.0);
    let th = nthreads();
    let mut k2 = 0.0f64;
    let mut k3_over = 0usize;
    let mut k3 = 0.0f64;
    let mut k3s = 0.0f64;
    let mut k6 = 0.0f64;
    let mut done = 0usize;
    let mut table = String::new();
    for cut in base_cuts().into_iter().filter(|c| c.m() <= opt.max_m) {
        let l = beat_cut_list_plant(cut, 0, Kind::C, &f.cut).list;
        for i in 0..ks.len() {
            k2 = k2.max(ward_residual_l(&l, qs[i], ks[i]));
        }
        // RULING 2: thirds read against max(5e-6, 10 rem); sum w - 1 against 3 x that bar; F(0) = 0 and F(3m) = 1 to 1e-12
        let (fb, rem) = stage0::cut_fr(cut, f, th);
        let m = cut.m();
        let w = weights_from_f(&fb, m, false);
        let bar = thirds_bar(rem);
        let read = stage0::thirds_read(&fb, m);
        let sw = (w.iter().sum::<f64>() - 1.0).abs();
        let ends = fb[0].abs().max((fb[3 * m] - 1.0).abs());
        if read > bar || sw > 3.0 * bar || ends > 1e-12 {
            k3_over += 1;
        }
        k3 = k3.max(sw);
        k3s = k3s.max(read);
        table += &format!("K3 cut={:02x} m={m} read={read:.3e} rem={rem:.3e} bar={bar:.3e} sumw={sw:.3e} bar3={:.3e} ends={ends:.1e}\n", cut.0, 3.0 * bar);
        for a in 0..3 {
            let mut l3 = [0.0; 3];
            l3[a] = PI / 3.0;
            k6 = k6.max(stage0::s_of(&l, [0.5 * l3[0], 0.5 * l3[1], 0.5 * l3[2]]).abs());
        }
        done += 1;
    }
    // K5 on the test cuts (stage 0 records the rest)
    let mut k5 = 0.0f64;
    for &c in &stage1::TEST_CUTS {
        let ctx = formula::make_ctx(&World { kind: Kind::C, cut: Cut(c), o: 0 }.name(), None, false, None);
        let (d1, d3, core) = formula::e1_values(&ctx);
        // K5 is the local form, bar 3e-5 (the E1 bar on D_j and on the step between the two radii); the dropped core is W2's own bar (1e-5), written per world by stage 0
        let _ = core;
        k5 = k5.max(maxabs(&d1)).max(maxabs(&d3)).max((0..3).map(|j| (d3[j] - d1[j]).abs()).fold(0.0, f64::max));
    }
    let _ = std::fs::write(out_dir().join("gates_k3.txt"), &table);
    let ok = k2 < 1e-12 && k3_over == 0 && k6 < 1e-12 && k5 <= 3e-5;
    g("G-K", ok, format!("{done} cuts: K2 {k2:.2e} (1e-12); K3 (ruling 2: thirds <= max(5e-6, 10 rem), |sum w - 1| <= 3 x that bar, per cut in gates_k3.txt) largest thirds {k3s:.2e}, largest |sum w - 1| {k3:.2e}, {k3_over} cuts over; K6 zeros {k6:.2e} (1e-12); K5 (E1 on the four test cuts) {k5:.2e} (3e-5)"))
}

/// G-b2: the control `b2` (`N = 3`, `J = 1.5`) fails E1 with `D = 1.5`.
pub fn g_b2(f: &Faults) -> G {
    let ctx = formula::make_ctx("b2", None, false, None);
    let (mut d1, mut d3, mut core) = formula::e1_values(&ctx);
    if f.e1_blind {
        d1 = [0.0; 3];
        d3 = [0.0; 3];
        core = [0.0; 3];
    }
    let failed = !formula::e1_ok(d1, d3, core);
    let dm = maxabs(&d1);
    g("G-b2", failed && (dm - 1.5).abs() < 1e-2, format!("b2: D_j(1e-5) = {:?} (max |D| {dm:.4}, predicted 1.5); E1 {}", d1, if failed { "fails, as it must" } else { "passes (it must fail)" }))
}

/// G-L1 (band): P's level-1 spread below `3e-7`.
pub fn g_l1(_f: &Faults, opt: &Opt) -> G {
    if opt.cheap && !stage1::load_bands(1).contains_key("Cc00o0") {
        return G { tag: "G-L1", st: St::Skip, detail: "band integral not run (--cheap)".into() };
    }
    let b = band("Cc00o0", 1);
    g("G-L1", b.spread() < 3e-7, format!("P level-1 spread {:.3e} (bar 3e-7)", b.spread()))
}

/// G-Part1 (band): level 2 on P, d6, d7, d9 and level 3 on P against the banked numbers.
pub fn g_part1(f: &Faults, opt: &Opt) -> G {
    let banked2: [(&str, [f64; 3], f64); 4] = [
        ("Cc00o0", [0.0204695950, 0.0204696000, 0.0204695958], -6.1246849596),
        ("Cc08o0", [0.0186185419, 0.0186185408, 0.0186185414], -5.6655308358),
        ("Cc14o0", [0.0184027312, 0.0184027358, 0.0184027294], -5.6119989650),
        ("Cc55o0", [0.0181753168, 0.0181752959, 0.0181753049], -5.5555887622),
    ];
    let b3 = [0.0205132497, 0.0205132448, 0.0205132440];
    if opt.cheap && !stage1::load_bands(2).contains_key("Cc55o0") {
        return G { tag: "G-Part1", st: St::Skip, detail: "band integrals not run (--cheap)".into() };
    }
    let (mut dx, mut dpv) = (0.0f64, 0.0f64);
    for (n, x, pv) in banked2 {
        let b = band(n, 2).biased(f);
        for j in 0..3 {
            dx = dx.max((b.x[j] - x[j]).abs());
        }
        dpv = dpv.max((b.pv[0] - pv).abs());
    }
    let p3 = band("Cc00o0", 3).biased(f);
    let d3 = (0..3).map(|j| (p3.x[j] - b3[j]).abs()).fold(0.0, f64::max);
    g("G-Part1", dx < 1e-9 && dpv < 1e-8 && d3 < 1e-9, format!("level 2: max |X_j - banked| {dx:.2e} (1e-9), max |PV_0 - banked| {dpv:.2e} (1e-8); P level 3: {d3:.2e} (1e-9)"))
}

/// G-SHARE.
pub fn g_share(f: &Faults) -> G {
    let th = nthreads();
    let subs: Vec<(usize, f64)> = hr::SUBS.to_vec();
    let mut fp = carrier_f(&subs, th);
    if f.thirds_linear {
        for p in 0..=15 {
            fp[p] = p as f64 / 15.0;
        }
    }
    let d = |p: usize, x: f64| (fp[p] - x).abs();
    let ends = fp[0].abs().max((fp[15] - 1.0).abs());
    let sym = (0..=15).map(|p| (fp[p] + fp[15 - p] - 1.0).abs()).fold(0.0, f64::max);
    let ok_v = d(5, 0.333334) < 2e-6 && d(10, 0.666666) < 2e-6 && d(2, 0.132209) < 2e-6 && d(3, 0.201126) < 2e-6 && d(4, 0.267230) < 2e-6;
    // the old SUBS gives the old numbers bit for bit
    let old = hr::shares(hr::Place(5.0), hr::NO_DRIVE, &TS, th);
    let new = hr::shares_n(&hr::SUBS, hr::Place(5.0), hr::NO_DRIVE, &TS, th);
    let bits = old.0.to_bits() == new.0.to_bits() && old.1.to_bits() == new.1.to_bits();
    g("G-SHARE", ok_v && ends < 1e-12 && sym < 2e-6 && bits, format!("F(5), F(10) = {:.6}, {:.6}; F(2), F(3), F(4) = {:.6}, {:.6}, {:.6} (2e-6); F(0), F(15) end error {ends:.1e}; max |F(p) + F(15-p) - 1| {sym:.2e} (2e-6); old SUBS bit for bit: {bits}", fp[5], fp[10], fp[2], fp[3], fp[4]))
}

/// G-REL: kind R, P, `o = 2`: `F(7) - F(2)` is `1/3` measured from the reading's own first place.
pub fn g_rel(f: &Faults) -> G {
    let (fb, rem) = stage0::cut_fr(Cut(0), &Faults { thirds_linear: false, ..*f }, nthreads());
    let bar = thirds_bar(rem);
    let (a, b, ok) = w4a(Kind::R, &fb, 5, 2, f.rel_from_base_zero, bar);
    let rel = fb[7] - fb[2];
    g("G-REL", ok && (rel - 1.0 / 3.0).abs() <= bar && (a - 1.0 / 3.0).abs() <= bar, format!("F(7) - F(2) = {:.6} - {:.6} = {rel:.6}; the reading's W4a values {a:.6}, {b:.6}; rem {rem:.2e}, bar {bar:.2e}", fb[7], fb[2]))
}

/// G-W: weights from the cut's own `F`.
pub fn g_w(f: &Faults) -> G {
    let th = nthreads();
    let cuts = base_cuts();
    let mut worst_sum = 0.0f64;
    let mut worst_rec = 0.0f64;
    let mut neg = 0usize;
    let mut sum_over = 0usize;
    for cut in &cuts {
        let m = cut.m();
        let (_, rem) = stage0::cut_fr(*cut, &Faults { thirds_linear: false, ..*f }, th);
        let own = cut_f(*cut, &Faults { thirds_linear: false, ..*f }, th);
        let recomputed = weights_from_f(&own, m, false);
        let used: Vec<f64> = if f.w_from_wrong_cut {
            match cuts.iter().find(|c| c.m() == m && c.0 != cut.0) {
                Some(o) => weights_from_f(&cut_f(*o, &Faults { thirds_linear: false, ..*f }, th), m, false),
                None => recomputed.clone(),
            }
        } else {
            weights_from_f(&cut_f(*cut, f, th), m, f.w_raw)
        };
        let sw = (used.iter().sum::<f64>() - 1.0).abs();
        worst_sum = worst_sum.max(sw);
        if sw > 3.0 * thirds_bar(rem) {
            sum_over += 1;
        }
        worst_rec = worst_rec.max(used.iter().zip(&recomputed).map(|(a, b)| (a - b).abs()).fold(0.0, f64::max));
        neg += used.iter().filter(|&&w| w <= 0.0).count();
    }
    g("G-W", sum_over == 0 && worst_rec < 1e-12 && neg == 0, format!("128 cuts: max |sum w - 1| {worst_sum:.2e} (ruling 2: bar 3 x max(5e-6, 10 rem) per cut; {sum_over} cuts over), max |w - 3 (F(o+1) - F(o))| {worst_rec:.2e} (1e-12); non-positive weights {neg}"))
}

/// G-W3.
pub fn g_w3(f: &Faults) -> G {
    let a = word_bits(&beat_cut_list_plant(Cut(0), 0, Kind::C, &f.cut).list, f.w3a_from_m);
    let b = word_bits(&beat_cut_list_plant(Cut(0x08), 0, Kind::C, &f.cut).list, f.w3a_from_m);
    let c = word_bits(&beat_pp_list(), f.w3a_from_m);
    g("G-W3", a == (5, 5) && b == (5, 6) && c == (8, 5), format!("P {a:?} (5, 5); d6 {b:?} (5, 6); PP {c:?} (8, 5)"))
}

/// The speeds of the period-3 class of P (PERIOD-SPEEDS-1), by the walk's own quaternion.
fn period3_range(f: &Faults) -> (f64, f64, usize) {
    let l = 32usize;
    let p = beat_list();
    let (mut lo, mut hi, mut n) = (f64::INFINITY, 0.0f64, 0usize);
    for idx in 0..l * l * l {
        let k = hr::mode_k(idx, l);
        let (vn, om) = hr::phase(true, k);
        if vn < 1e-12 || hr::period(om, hr::PERIOD_TOL) != 3 {
            continue;
        }
        let v = speed_vec(&p, k, 1e-6, !f.speed_per_beat);
        let s = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        lo = lo.min(s);
        hi = hi.max(s);
        n += 1;
    }
    (lo, hi, n)
}

pub fn g_speed(f: &Faults) -> G {
    let p = beat_list();
    let w = w5_list(&p, f);
    let (lo, hi, n) = period3_range(f);
    g("G-SPEED", (w.vmax - 1.0).abs() < 1e-6 && (lo - 0.324082).abs() < 1e-6 && (hi - 0.511443).abs() < 1e-6, format!("P: max |v_a| {:.9} (1 to 1e-6); period-3 |v| range {lo:.6} .. {hi:.6} over {n} modes (0.324082 .. 0.511443, 1e-6)", w.vmax))
}

/// G-SPEED-ALL: the theorem's numeric check on every census world.
pub fn g_speed_all(f: &Faults) -> G {
    let mut worlds = enumerate_worlds(12, Kind::C);
    worlds.extend(enumerate_worlds(12, Kind::R));
    let res = hr::par_map(&worlds, nthreads(), |&w| {
        let cl = beat_cut_list_plant(w.cut, w.o, w.kind, &f.cut);
        let r = w5_list(&cl.list, &Faults { speed_cap_loose: f.speed_cap_loose, speed_per_beat: f.speed_per_beat, ..Faults::default() });
        (r.vmax, r.axis_dev, w5_ok(&r, f))
    });
    let vmax = res.iter().map(|r| r.0).fold(0.0, f64::max);
    let dev = res.iter().map(|r| r.1).fold(0.0, f64::max);
    let nbad = res.iter().filter(|r| !r.2).count();
    // the attained maximum is checked to 1e-6 whatever the bar is
    g("G-SPEED-ALL", nbad == 0 && (vmax - 1.0).abs() < 1e-6 && dev < 1e-6, format!("{} worlds: max |v_a| {vmax:.9} (<= 1 + 1e-6, attained to 1e-6), max |max - 1| at the axis waves {dev:.2e}; {nbad} outside the bar", worlds.len()))
}

/// G-HELD and G-HELD-OFF: the generalised survey on P and on P at `o = 1`.
pub fn g_held(_f: &Faults) -> G {
    let p = aq(&beat_list());
    let ft = hr::survey_rotations(&p, 32, &[[1.0 / 3f64.sqrt(); 3]], nthreads());
    let counts: Vec<usize> = (0..15).map(|q| ft.free[0][q].len()).collect();
    let mut all: Vec<u32> = (0..15).flat_map(|q| ft.free[0][q].clone()).collect();
    all.sort();
    all.dedup();
    let want = [0usize, 12, 20, 20, 12];
    let ok = (0..15).all(|q| counts[q] == want[q % 5]) && all.len() == 108;
    g("G-HELD", ok, format!("P diagonal read, per place {counts:?}; {} distinct modes (108)", all.len()))
}

pub fn g_held_off(f: &Faults) -> G {
    let p = aq(&beat_list());
    let ft = hr::survey_rotations(&p, 32, &[[1.0 / 3f64.sqrt(); 3]], nthreads());
    let pl = w4b_places(1, 5, f.w4b_base_words);
    let n = ft.free[0][pl[0]].len();
    g("G-HELD-OFF", n == 12, format!("P at o = 1: free modes of the diagonal read at its first word place (matrix place {}): {n} (12)", pl[0]))
}

fn z_modes_of(lists: &[Vec<(usize, f64)>], l: usize) -> Vec<u32> {
    let mut z = Vec::new();
    for idx in 0..l * l * l {
        let k = hr::mode_k(idx, l);
        let v = hr::matrix_list_quat(&lists[0], k);
        if (v[1] * v[1] + v[2] * v[2] + v[3] * v[3]).sqrt() < hr::Z_BAR {
            z.push(idx as u32);
        }
    }
    z
}

/// G-Z: Z is the same for every world and holds `k = 0` and the three `k_a = pi`; modes in Z are never counted as shared.
pub fn g_z(f: &Faults) -> G {
    let l = 32usize;
    let mut lists = vec![world_aq(World { kind: Kind::C, cut: Cut(0), o: 0 }, &f.cut)];
    for (c, o) in [(0x08u8, 0usize), (0x08, 3), (0x14, 0), (0x14, 5), (0x55, 0), (0x55, 7), (0x7f, 9)] {
        lists.push(world_aq(World { kind: Kind::C, cut: Cut(c), o }, &f.cut));
    }
    let z0 = z_modes_of(&lists[..1], l);
    let same = (1..lists.len()).all(|i| z_modes_of(&lists[i..i + 1], l) == z0);
    let want: Vec<u32> = [[0, 0, 0], [l / 2, 0, 0], [0, l / 2, 0], [0, 0, l / 2]].iter().map(|m| (m[0] * l * l + m[1] * l + m[2]) as u32).collect();
    let has = want.iter().all(|w| z0.contains(w));
    let mode = if f.z_as_axis { hr::OverlapMode::ZAsAxis } else { hr::OverlapMode::Lines };
    let xf = vec![hr::AxisXf::None; lists.len()];
    let ov = hr::overlap_survey(&lists, &xf, &[], l, hr::FREE_BAR, mode, nthreads());
    let part = ov.outside_z + ov.z_modes.len() == l * l * l && ov.z_modes == z0;
    g("G-Z", same && has && part && ov.z_consistent, format!("|Z| = {} (the same for {} worlds: {same}); holds k = 0 and the three pi modes: {has}; outside Z {} + Z {} = {} (the modes of Z are not counted)", z0.len(), lists.len(), ov.outside_z, ov.z_modes.len(), l * l * l))
}

/// G-OVERLAP: SH1 and the three controls.
pub fn g_overlap(f: &Faults) -> G {
    let l = 32usize;
    let th = nthreads();
    let mode = if f.z_as_axis { hr::OverlapMode::ZAsAxis } else if f.overlap_signed { hr::OverlapMode::Signed } else if f.overlap_all { hr::OverlapMode::TolAll } else { hr::OverlapMode::Lines };
    let lists: Vec<Vec<(usize, f64)>> = [0x00u8, 0x08, 0x14, 0x55].iter().map(|&c| world_aq(World { kind: Kind::C, cut: Cut(c), o: 0 }, &f.cut)).collect();
    let xf = vec![hr::AxisXf::None; 4];
    let ov = hr::overlap_survey(&lists, &xf, &[], l, hr::FREE_BAR, mode, th);
    let mut sh1 = 0.0f64;
    for a in 0..4 {
        for b in a + 1..4 {
            sh1 = sh1.max(ov.maxsin(a, b));
        }
    }
    let p = vec![lists[0].clone(), lists[0].clone()];
    let neg = hr::overlap_survey(&p, &[hr::AxisXf::None, hr::AxisXf::Negate], &[], l, hr::FREE_BAR, mode, th);
    let ax = {
        let v = [1.0, 2.0, 3.0f64];
        let n = (14.0f64).sqrt();
        [v[0] / n, v[1] / n, v[2] / n]
    };
    let rot = hr::overlap_survey(&p, &[hr::AxisXf::None, hr::AxisXf::Rotate { axis: ax, angle: 0.3 }], &[], l, hr::FREE_BAR, mode, th);
    let fneg = neg.frac(0, 1);
    let frot = rot.frac(0, 1);
    let zok = neg.outside_z + neg.z_modes.len() == l * l * l && rot.outside_z + rot.z_modes.len() == l * l * l;
    let ok = sh1 < 1e-13 && neg.maxsin(0, 1) == 0.0 && fneg == 1.0 && frot < 0.01 && zok;
    g("G-OVERLAP", ok, format!("sin theta between cuts at offset 0: max {sh1:.2e} (1e-13); P vs negated P: max {:.1e}, shared {fneg:.4} (must be 1); P vs rotated 0.3 rad: shared {frot:.5} (< 0.01); Z never counted shared: {zok}", neg.maxsin(0, 1)))
}

/// G-REFINE: the free set of the diagonal read at P's places, embedded by position in every cut, is P's.
pub fn g_refine(f: &Faults) -> G {
    let diag = [[1.0 / 3f64.sqrt(); 3]];
    let p_ft = hr::survey_rotations(&aq(&beat_list()), 32, &diag, nthreads());
    let p_pos = Cut(0).positions();
    let mut bad = Vec::new();
    for cut in base_cuts() {
        let m = cut.m();
        let pos = cut.positions();
        let ft = hr::survey_rotations(&aq(&beat_cut_list_plant(cut, 0, Kind::C, &f.cut).list), 32, &diag, nthreads());
        for fr in 0..3 {
            for (pi, &x) in p_pos.iter().enumerate() {
                let Some(i) = pos.iter().position(|&y| pos_eq(x, y)) else {
                    bad.push(format!("{:02x}: position {x} missing", cut.0));
                    continue;
                };
                let place = fr * m + i + if f.refine_off_by_one { 1 } else { 0 };
                if ft.free[0][place % (3 * m)] != p_ft.free[0][fr * 5 + pi] {
                    bad.push(format!("{:02x}: frame {fr} position {x}", cut.0));
                }
            }
        }
    }
    g("G-REFINE", bad.is_empty(), format!("128 cuts, 15 places each: {} mismatches {:?}", bad.len(), &bad[..bad.len().min(3)]))
}

/// G-REV (band): `rev` with mirror reproduces P's price to `5e-9`; without the mirror it differs by more than `1e-6`.
pub fn g_rev(f: &Faults, opt: &Opt) -> G {
    if opt.cheap && !stage1::load_bands(2).contains_key("rev+mirror") {
        return G { tag: "G-REV", st: St::Skip, detail: "band integrals not run (--cheap)".into() };
    }
    let p = band("Cc00o0", 2);
    let with = band(if f.rev_no_mirror { "rev" } else { "rev+mirror" }, 2);
    let without = band("rev", 2);
    let dw = (0..3).map(|j| (with.x[j] - p.x[j]).abs()).fold(0.0, f64::max);
    let dn = (0..3).map(|j| (without.x[j] - p.x[j]).abs()).fold(0.0, f64::max);
    g("G-REV", dw <= 5e-9 && dn > 1e-6, format!("level 2: |X_rev(mirror) - X_P| {dw:.2e} (5e-9); without the mirror {dn:.2e} (> 1e-6)"))
}

/// `T*_c`: the mean of the totals of the other cuts. The plant `remainder_leak` (15) lets the cut's own total in.
pub fn tstar(totals: &[f64], idx: usize, leak: bool) -> f64 {
    let v: Vec<f64> = totals.iter().enumerate().filter(|(i, _)| leak || *i != idx).map(|(_, x)| *x).collect();
    v.iter().sum::<f64>() / v.len() as f64
}

/// G-REM.
pub fn g_rem(f: &Faults) -> G {
    let t = [-5.6, -5.7, -5.8, -5.9];
    let a = tstar(&t, 0, f.remainder_leak);
    let mut t2 = t;
    t2[0] = f64::NAN;
    let b = tstar(&t2, 0, f.remainder_leak);
    g("G-REM", a.is_finite() && b.is_finite() && a == b, format!("T*_P {a} with P's total, {b} with NaN in its place (equal and finite)"))
}

/// G-F: C3, G-F, G-test, G-sing are P's own where `s` is P's: `max |s_world(l) - s_P(l)|` over 1000 `l` for every cut.
pub fn g_f(f: &Faults) -> G {
    let mut worst = 0.0f64;
    for cut in base_cuts() {
        worst = worst.max(stage0::gf_same(&beat_cut_list_plant(cut, 0, Kind::C, &f.cut).list));
    }
    g("G-F", worst < 1e-13, format!("128 cuts: max |s_cut(l) - s_P(l)| over 1000 l: {worst:.2e} (1e-13)"))
}

/// G-SCAN: the three scans on a synthetic record.
pub fn g_scan(f: &Faults) -> G {
    let rows: Vec<String> = (0..6).map(|i| format!("w{i}")).collect();
    let cols: Vec<(String, Vec<f64>)> = vec![
        ("const_col".into(), vec![1.0; 6]),
        ("lone_rest_const".into(), vec![2.0, 2.0, 2.0, 2.0, 2.0, 9.0]),
        ("zero_mean".into(), vec![1e-10, -1e-10, 2e-10, 0.0, -2e-10, 1e-10]),
        ("varied".into(), vec![1.0, 2.0, 3.0, 4.0, 5.0, 6.0]),
    ];
    let a = hr::scan_a(&cols);
    let b = hr::scan_b(&cols, &rows, &[], f.scan_div0);
    let a_const = a.iter().any(|x| x.column == "const_col" && x.detail.starts_with("constant"));
    let a_zero = a.iter().any(|x| x.column == "zero_mean" && x.detail.contains("about zero"));
    let b_rest = b.iter().any(|x| x.column == "lone_rest_const" && x.detail.contains("rest constant"));
    let finite = b.iter().all(|x| !x.detail.contains("inf") && !x.detail.contains("NaN"));
    let cc = hr::scan_c(&[("sum".into(), vec![vec![1.0, 2.0, 3.0], vec![2.0, 1.0, 0.0]])]);
    let c_ok = cc.len() == 1;
    let names = crate::families::scan_column_names(f);
    let list_ok = names == crate::families::SCANNED.iter().map(|s| s.to_string()).collect::<Vec<_>>();
    g("G-SCAN", a_const && a_zero && b_rest && finite && c_ok && list_ok, format!("constant column flagged {a_const}; zero-mean by absolute spread {a_zero}; lone row 'rest constant' {b_rest}, no division by zero {finite}; scan C {c_ok}; scanned columns equal the stake's list {list_ok} ({} columns)", names.len()))
}

#[derive(Clone, Copy)]
pub struct Opt {
    /// skip the gates that need a band integral unless their record exists
    pub cheap: bool,
    /// cuts up to this `m` in the per-cut loops of G-K
    pub max_m: usize,
}

/// Run one gate by tag.
pub fn run_tag(tag: &str, f: &Faults, o: &Opt) -> G {
    match tag {
        "G-COUNT" => g_count(f),
        "G-LIST" => g_list(f),
        "G-U" => g_u(f),
        "G-OFF" => g_off(f),
        "G-SLOTS" => g_slots(f),
        "G-WRAP" => g_wrap(f),
        "G-V" => g_v(f),
        "G-K" => g_k(f, o),
        "G-b2" => g_b2(f),
        "G-L1" => g_l1(f, o),
        "G-Part1" => g_part1(f, o),
        "G-SHARE" => g_share(f),
        "G-REL" => g_rel(f),
        "G-W" => g_w(f),
        "G-W3" => g_w3(f),
        "G-SPEED" => g_speed(f),
        "G-SPEED-ALL" => g_speed_all(f),
        "G-HELD" => g_held(f),
        "G-HELD-OFF" => g_held_off(f),
        "G-Z" => g_z(f),
        "G-OVERLAP" => g_overlap(f),
        "G-REFINE" => g_refine(f),
        "G-REV" => g_rev(f, o),
        "G-REM" => g_rem(f),
        "G-SCAN" => g_scan(f),
        "G-F" => g_f(f),
        other => G { tag: "G-?", st: St::Fail, detail: format!("unknown gate {other}") },
    }
}

/// The gates of the stake that `gates` runs (the extra tags in `TAGS` are internal aliases).
pub const RUN_ORDER: [&str; 26] = [
    "G-COUNT", "G-LIST", "G-U", "G-OFF", "G-SLOTS", "G-WRAP", "G-V", "G-K", "G-b2", "G-L1", "G-Part1", "G-SHARE", "G-REL", "G-W", "G-W3", "G-SPEED", "G-SPEED-ALL", "G-HELD", "G-HELD-OFF", "G-Z", "G-OVERLAP", "G-REFINE", "G-REV", "G-REM", "G-SCAN", "G-F",
];

pub fn run(args: &[String]) {
    let cheap = args.iter().any(|a| a == "--cheap");
    let o = Opt { cheap, max_m: 12 };
    let f = Faults::default();
    let mut out = String::new();
    let mut red = 0usize;
    for tag in RUN_ORDER {
        let t0 = std::time::Instant::now();
        let r = run_tag(tag, &f, &o);
        let word = match r.st {
            St::Pass => "PASS",
            St::Fail => {
                red += 1;
                "FAIL"
            }
            St::Skip => "SKIP",
        };
        let line = format!("GATE {} {} {} ({:.0} s)", r.tag, word, r.detail, t0.elapsed().as_secs_f64());
        println!("{line}");
        out += &line;
        out += "\n";
    }
    std::fs::write(out_dir().join("gates.txt"), out).unwrap();
    println!("{}", if red == 0 { "all gates run are green".to_string() } else { format!("{red} gate(s) RED: branch B0, nothing is read") });
}

/// Diagnostic: E1's numbers on each of the four test cuts (not a gate).
pub fn diag_e1() {
    for &c in &stage1::TEST_CUTS {
        let name = World { kind: Kind::C, cut: Cut(c), o: 0 }.name();
        let ctx = formula::make_ctx(&name, None, false, None);
        let (d1, d3, core) = formula::e1_values(&ctx);
        println!("{name}: d1 {:?} d3 {:?} core {:?} ok {} n {} j {} r_in {}", d1, d3, core, formula::e1_ok(d1, d3, core), ctx.n, ctx.j, ctx.r_in);
    }
}

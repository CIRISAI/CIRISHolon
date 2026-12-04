//! HELD-CHARGE-1: what charge does a held pattern carry, and what is the map between the words?
//! Stake `conformance/omega/HELD_CHARGE1_STAKE.md` (frozen). Reading of each section: `conformance/omega/HELD_CHARGE1_CODE_NOTES.md`.
//! The instrument is `holon_closure::held_charge` (and `held_reads`); this file is the gates (section 8), Part B (section 4), Part C
//! (section 5, 11) and the plants (section 10), each a subcommand. Plain text records, one fact per line, a final BRANCH line per family.
//!
//! Usage:  held_charge1 gates   [--lattice N]            every gate of section 8
//!         held_charge1 exact   [--lattice N] [--no-gates]   Part B: the exact table in Q(sqrt2) and its branches
//!         held_charge1 measure [--lattice N] [--no-gates]   Part C: MS-1 to MS-4
//!         held_charge1 plants  [i|ii|...|xx|all] [--lattice N]   each plant its own run of the check that must convict it
//! `--lattice` is the held-set lattice: 32 is the staked one, 16 the cross-check. Threads: env HELD_THREADS (default 4).
//! Deterministic: no randomness, no clock in the output except the final seconds line.
use holon_closure::held_charge::*;
use holon_closure::held_reads::*;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::time::Instant;

/// Three-point F at places 0..14, the banked lattice values of HELD_READS1B_RUN (six figures).
const BANKED_F: [f64; 15] = [0.0, 0.066104, 0.132209, 0.201126, 0.267230, 0.333334, 0.399437, 0.465541, 0.534458, 0.600562, 0.666666, 0.732770, 0.798875, 0.867791, 0.933896];

/// Section 7: the words' bar, four times the half-unit of the six-figure print.
const BAR_WORDS: f64 = 2e-6;

struct Ctx {
    l: usize,
    th: usize,
    half: Vec<[f64; 3]>,
    held: Vec<HeldMode>,
    chi: [f64; 3],
    diag: [f64; 3],
}

struct Out {
    name: &'static str,
    ok: bool,
    detail: String,
}

fn ax(a: usize) -> [bool; 3] {
    [a == 0, a == 1, a == 2]
}

fn ok_str(b: bool) -> &'static str {
    if b {
        "green"
    } else {
        "RED"
    }
}

fn bar_of(rem: f64) -> f64 {
    BAR_WORDS.max(10.0 * rem)
}

fn places_1_14() -> Vec<f64> {
    (1..=14).map(|p| p as f64).collect()
}

fn ks_of(list: &[HeldMode]) -> Vec<[f64; 3]> {
    list.iter().map(|h| h.k).collect()
}

fn fmt_x(x: Qs2) -> String {
    format!("{} ({:.6})", x.show(), x.to_f64())
}

fn pat(h: &HeldMode, w: &[(f64, f64)]) -> Vec<(f64, f64)> {
    h.places.iter().zip(w.iter()).map(|(&p, &(_, wi))| (p as f64, wi)).collect()
}

// ------------------------------------------------------------------------------------------------------------------------------
// gates (section 8)
// ------------------------------------------------------------------------------------------------------------------------------

const WANT_COUNTS: [usize; 15] = [0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12];
const WANT_SINGLE: [usize; 15] = [0, 0, 8, 2, 2, 0, 0, 8, 2, 2, 0, 0, 8, 2, 2];

fn gate_a(c: &Ctx, plant: Plant) -> Out {
    let list = held_list(c.l, plant, c.th);
    let mut counts = [0usize; 15];
    for h in &list {
        for &p in &h.places {
            counts[p] += 1;
        }
    }
    let distinct = list.iter().filter(|h| !h.places.is_empty()).count();
    let mut single = [0usize; 15];
    let mut by_n: BTreeMap<usize, usize> = BTreeMap::new();
    for h in &list {
        if h.places.len() == 1 {
            single[h.places[0]] += 1;
        }
        if !h.places.is_empty() {
            *by_n.entry(h.places.len()).or_insert(0) += 1;
        }
    }
    let mult4 = list.iter().all(|h| h.m32.iter().all(|m| m % 4 == 0));
    let n123 = (by_n.get(&1).copied().unwrap_or(0), by_n.get(&2).copied().unwrap_or(0), by_n.get(&3).copied().unwrap_or(0));
    let ok = counts == WANT_COUNTS && distinct == 108 && single == WANT_SINGLE && n123 == (36, 60, 12) && by_n.keys().all(|k| *k <= 3);
    Out {
        name: "G-A held sets",
        ok,
        detail: format!(
            "lattice {}: counts {:?}; distinct {}; one-place per place {:?}; by number of places {:?}; every held m32 a multiple of 4: {}{}",
            c.l,
            counts,
            distinct,
            single,
            by_n,
            mult4,
            if mult4 { "" } else { " (the f64 path of section 4 would be named; NOT IMPLEMENTED)" }
        ),
    }
}

fn cross_lattice(l: usize) -> usize {
    match l {
        32 => 16,
        16 => 32,
        _ => 16,
    }
}

fn gate_x(c: &Ctx, plant: Plant) -> Out {
    let lx = cross_lattice(c.l);
    let a = held_list(c.l, plant, c.th);
    let b = held_list(lx, plant, c.th);
    let mut worst_k = 0.0f64;
    let mut same = a.len() == b.len();
    if same {
        for (x, y) in a.iter().zip(b.iter()) {
            if x.m32 != y.m32 || x.places != y.places {
                same = false;
                break;
            }
            for q in 0..3 {
                worst_k = worst_k.max((x.k[q] - y.k[q]).abs());
            }
        }
    }
    let ok = same && worst_k < 1e-12;
    Out { name: "G-X lattice 16", ok, detail: format!("lattice {} ({} modes) against lattice {} ({} modes): same m32 and place sets {}; largest momentum difference {:.3e} (bar 1e-12)", c.l, a.len(), lx, b.len(), same, worst_k) }
}

fn gate_orb(c: &Ctx, plant: Plant) -> Out {
    let sig: fn([usize; 3]) -> [usize; 3] = if plant == Plant::SigmaSwap { sigma_swap::<usize> } else { sigma_cyc::<usize> };
    let list = &c.held;
    let cube = list.iter().all(|h| sig(sig(sig(h.m32))) == h.m32);
    let orbs = orbits(list, sig);
    let closed = orbs.iter().all(|o| !o.open && (o.members.len() == 3 || o.members.len() == 1));
    let total: usize = orbs.iter().map(|o| o.members.len()).sum();
    let n3 = orbs.iter().filter(|o| o.members.len() == 3).count();
    let fixed: Vec<[usize; 3]> = orbs.iter().filter(|o| o.members.len() == 1).map(|o| list[o.members[0]].m32).collect();
    let mut shift_ok = true;
    for o in orbs.iter().filter(|o| o.members.len() == 3 && !o.open) {
        for j in 0..3 {
            let (a, b) = (&list[o.members[j]], &list[o.members[(j + 1) % 3]]);
            let mut sh: Vec<usize> = a.places.iter().map(|p| (p + 5) % 15).collect();
            sh.sort();
            if sh != b.places {
                shift_ok = false;
            }
        }
    }
    let gs = list.iter().map(|h| g_sigma_check(h.k)).fold(0.0, f64::max);
    let ok = cube && closed && total == list.len() && n3 >= 1 && shift_ok && gs <= 1e-15;
    Out {
        name: "G-ORB orbits",
        ok,
        detail: format!(
            "sigma^3 = identity {}; every orbit closed, size 3 or 1 {}; sizes sum {} of {}; size-3 orbits {}; size-1 (fixed) modes {} {:?}; set(sigma k) = set(k)+5 {}; g_s(sigma k) = g_(s-5)(k) worst {:.1e}",
            cube,
            closed,
            total,
            list.len(),
            n3,
            fixed.len(),
            fixed,
            shift_ok,
            gs
        ),
    }
}

/// The orbits of the half-offset lattice: `[idx, sigma idx, sigma^2 idx]` (a fixed point once), from its minimum.
fn half_orbits() -> Vec<Vec<usize>> {
    let sig = |i: usize| {
        let m = mode_m(i, 16);
        m[2] * 256 + m[0] * 16 + m[1]
    };
    let mut out = Vec::new();
    for i in 0..4096usize {
        let (j, k) = (sig(i), sig(sig(i)));
        if i <= j && i <= k {
            let mut v = vec![i];
            if j != i {
                v.push(j);
                v.push(k);
            }
            out.push(v);
        }
    }
    out
}

fn gate_w(c: &Ctx, plant: Plant) -> Out {
    let places16: Vec<f64> = (0..=15).map(|p| p as f64).collect();
    let ts = [256usize, 512, 1024];
    let th = c.th;
    let pm: Vec<Vec<Vec<f64>>> = ts.iter().map(|&t| p_modes_plant(&c.half, &places16, t, NO_DRIVE, c.chi, th, plant)).collect();
    let pp: Vec<Vec<f64>> = ts.iter().map(|&t| p_places(&places16, t, NO_DRIVE, th)).collect();
    // (a) p_places and p_modes agree
    let mut agree = 0.0f64;
    for ti in 0..3 {
        let mean = lattice_mean(&pm[ti], th);
        for p in 0..16 {
            agree = agree.max((mean[p] - pp[ti][p]).abs());
        }
    }
    // F(p) = sum_k D_k(p)/sum_k D_k(15): the weights w_k = D_k(15)/sum D(15) applied to F_k = D_k(p)/D_k(15)
    let dsum = |ti: usize, p: usize| -> f64 { (0..c.half.len()).map(|k| ts[ti] as f64 * (pm[ti][k][p] - pm[ti][k][0])).sum() };
    let two = |p: usize| richardson(&[dsum(0, p), dsum(1, p)]) / richardson(&[dsum(0, 15), dsum(1, 15)]);
    let three = |p: usize| rich(&[dsum(0, p), dsum(1, p), dsum(2, p)], plant) / rich(&[dsum(0, 15), dsum(1, 15), dsum(2, 15)], plant);
    let (t5, t10) = (two(5), two(10));
    let (h5, h10) = (three(5), three(10));
    let ref2 = (shares(Place(5.0), NO_DRIVE, &[256, 512], th).1, shares(Place(10.0), NO_DRIVE, &[256, 512], th).1);
    let ref3 = (shares(Place(5.0), NO_DRIVE, &[256, 512, 1024], th).1, shares(Place(10.0), NO_DRIVE, &[256, 512, 1024], th).1);
    let a_ok = agree <= 1e-12
        && (t5 - 0.333129).abs() <= BAR_WORDS
        && (t10 - 0.666519).abs() <= BAR_WORDS
        && (h5 - 0.333334).abs() <= BAR_WORDS
        && (h10 - 0.666666).abs() <= BAR_WORDS
        && (t5 - ref2.0).abs() <= 1e-9
        && (t10 - ref2.1).abs() <= 1e-9
        && (h5 - ref3.0).abs() <= 1e-9
        && (h10 - ref3.1).abs() <= 1e-9;
    // (b) sigma orbits of the half-offset lattice
    let orbs = half_orbits();
    let mut covered = vec![0usize; 4096];
    let mut exact_ok = true;
    let mut sums = vec![0.0f64; 16];
    for (oi, o) in orbs.iter().enumerate() {
        let mut members = o.clone();
        if plant == Plant::OrbitMix && members.len() == 3 && oi == 1 {
            members[2] = (members[2] + 1) % 4096;
        }
        let mut kk = c.half[members[0]];
        for (j, &m) in members.iter().enumerate() {
            covered[m] += 1;
            if c.half[m].iter().zip(kk.iter()).any(|(a, b)| a.to_bits() != b.to_bits()) {
                exact_ok = false;
            }
            if j + 1 < members.len() {
                kk = sigma_cyc(kk);
            }
            for p in 0..16 {
                sums[p] += pm[0][m][p];
            }
        }
    }
    let part_ok = covered.iter().all(|&x| x == 1);
    let mut orb_diff = 0.0f64;
    for p in 0..16 {
        orb_diff = orb_diff.max((sums[p] / 4096.0 - pp[0][p]).abs());
    }
    let b_ok = exact_ok && part_ok && orb_diff <= 1e-12;
    // (c) the banked table
    let mut c_worst = 0.0f64;
    for p in 1..=14usize {
        c_worst = c_worst.max((three(p) - BANKED_F[p]).abs());
    }
    let c_ok = c_worst <= BAR_WORDS;
    Out {
        name: "G-W the words, banked",
        ok: a_ok && b_ok && c_ok,
        detail: format!(
            "(a) T=256,512: F(5)={:.6} F(10)={:.6} (banked 0.333129, 0.666519), T=256,512,1024: {:.6}, {:.6} (0.333334, 0.666666), against shares() {:.1e}; p_places vs p_modes {:.2e} (bar 1e-12): {}; (b) {} orbits, members exactly k, sigma k, sigma^2 k {}, partition {}, sum of orbit sums vs (a) {:.2e}: {}; (c) banked F(p), places 1..14, worst {:.2e} (bar 2e-6): {}",
            t5,
            t10,
            h5,
            h10,
            (h5 - ref3.0).abs().max((h10 - ref3.1).abs()).max((t5 - ref2.0).abs()).max((t10 - ref2.1).abs()),
            agree,
            ok_str(a_ok),
            orbs.len(),
            exact_ok,
            part_ok,
            orb_diff,
            ok_str(b_ok),
            c_worst,
            ok_str(c_ok)
        ),
    }
}

fn thm_modes(c: &Ctx) -> Vec<[f64; 3]> {
    let mut ks = ks_of(&c.held);
    ks.extend_from_slice(&c.half[..64]);
    ks.push([0.7, 1.9, 2.6]);
    ks.push([2.2, 0.4, 1.3]);
    ks.push([1.1, 1.1, 1.1]);
    ks
}

fn gate_thm(c: &Ctx, plant: Plant) -> Out {
    let ks = thm_modes(c);
    let pl = places_1_14();
    let mut detail = Vec::new();
    let mut ok = true;
    for (vname, n) in [("view C (chi axis)", c.chi), ("view D (diagonal)", c.diag)] {
        let sh = share_modes(&ks, &pl, &Ladder::staked(), NO_DRIVE, n, c.th, plant);
        let (mut worst, mut worst_ratio, mut nread, mut nskip) = (0.0f64, 0.0f64, 0usize, 0usize);
        for (m, k) in ks.iter().enumerate() {
            if !sh.shareable(m) {
                nskip += 1;
                continue;
            }
            let g = gvec(*k);
            let phi: f64 = g.iter().sum();
            for (pi, p) in pl.iter().enumerate() {
                let err = (sh.f[m][pi] - cum(&g, *p) / phi).abs();
                let bar = bar_of(sh.rem[m][pi]);
                worst = worst.max(err);
                worst_ratio = worst_ratio.max(err / bar);
                nread += 1;
            }
        }
        if worst_ratio > 1.0 {
            ok = false;
        }
        // not vacuous: every theorem mode has J != 0 by choice (section 3), so a mode that cannot be shared, or a view with no read, is a fault of the instrument
        // (added after the staked run, when plant (xix) made all 175 modes unshareable and the gate passed on zero reads; the staked run had 0 unshareable and 2450 reads per view)
        if nskip > 0 || nread == 0 {
            ok = false;
        }
        detail.push(format!("{}: {} modes, {} not shareable, {} reads, worst |F_k - cum/Phi| {:.2e}, worst error/bar {:.3}", vname, ks.len(), nskip, nread, worst, worst_ratio));
    }
    // COR-3 on every pattern, view C
    let hk = ks_of(&c.held);
    let sh = share_modes(&hk, &pl, &Ladder::staked(), NO_DRIVE, c.chi, c.th, plant);
    let pats: Vec<Vec<(f64, f64)>> = c.held.iter().map(|h| pat(h, &place_weights(h.k, &h.places))).collect();
    let ones: Vec<Vec<(f64, f64)>> = pats.iter().map(|p| p.iter().map(|&(pl, _)| (pl, 1.0)).collect()).collect();
    let (cw2, cw1) = comb_shares(&hk, &pats, &Ladder::staked(), NO_DRIVE, c.chi, c.th, plant, &sh);
    let (cn2, _cn1) = comb_shares(&hk, &ones, &Ladder::staked(), NO_DRIVE, c.chi, c.th, plant, &sh);
    // COR-3 is gated on C (total weight one, the weight the one J is computed at). N1 (total weight r) is measured and reported, not gated:
    // K_t depends on the whole read schedule through the damping, so J(r) is not J(1) and N1 is not the plain sum (see the code notes).
    let (mut w3, mut n3, mut nr) = (0.0f64, 0usize, 0usize);
    let mut n1_gap = 0.0f64;
    for (m, h) in c.held.iter().enumerate() {
        if !sh.shareable(m) {
            continue;
        }
        let mut cs = 0.0;
        let mut ns = 0.0;
        let mut rm = 0.0f64;
        for (i, &p) in h.places.iter().enumerate() {
            let f = sh.f[m][p - 1];
            cs += pats[m][i].1 * f;
            ns += f;
            rm = rm.max(sh.rem[m][p - 1]);
        }
        let b1 = bar_of(rm.max((cw2[m] - cw1[m]).abs()));
        w3 = w3.max((cw2[m] - cs).abs() / b1);
        n1_gap = n1_gap.max((cn2[m] - ns).abs());
        n3 += 1;
        nr += h.places.len();
    }
    if w3 > 1.0 {
        ok = false;
    }
    detail.push(format!("COR-3 (C, total weight one): {} patterns ({} places), comb against sum of w_i F_k(p_i), worst error/bar {:.3}; N1 measured by the unit-width comb against the plain sum (reported, not gated): largest gap {:.3e}", n3, nr, w3, n1_gap));
    Out { name: "G-THM the theorem, numerically", ok, detail: detail.join("; ") }
}

fn gate_ref(c: &Ctx, plant: Plant) -> Out {
    let mut ks = ks_of(&c.held);
    ks.extend_from_slice(&c.half[..64]);
    let pl: Vec<f64> = (0..=15).map(|p| p as f64).collect();
    let pm = p_modes_plant(&ks, &pl, 256, NO_DRIVE, c.chi, c.th, plant);
    let mut worst = 0.0f64;
    for j in 0..=15usize {
        let s = p_sequential_modes(&ks, j, 256, NO_DRIVE, c.chi, c.th);
        for m in 0..ks.len() {
            worst = worst.max((pm[m][j] - s[m]).abs());
        }
    }
    Out { name: "G-REF", ok: worst <= 1e-12, detail: format!("{} modes x places 0..15 at T=256: p_modes against the step-by-step loop, worst {:.3e} (bar 1e-12)", ks.len(), worst) }
}

fn gate_id(c: &Ctx, plant: Plant) -> Out {
    let ks = ks_of(&c.held);
    let sh = share_modes(&ks, &[0.0, 15.0], &Ladder::staked(), NO_DRIVE, c.chi, c.th, plant);
    let (mut w0, mut w15, mut nshare) = (0.0f64, 0.0f64, 0usize);
    for m in 0..ks.len() {
        if sh.shareable(m) {
            nshare += 1;
            w0 = w0.max(sh.f[m][0].abs());
            w15 = w15.max((sh.f[m][1] - 1.0).abs());
        }
    }
    Out { name: "G-ID", ok: w0 <= 1e-12 && w15 <= 1e-12, detail: format!("{} shareable held modes: worst |F_k(0)| {:.2e}, worst |F_k(15) - 1| {:.2e} (bar 1e-12)", nshare, w0, w15) }
}

fn gate_view(c: &Ctx, plant: Plant) -> Out {
    let pl: Vec<f64> = (0..=15).map(|p| p as f64).collect();
    let pm = p_modes_plant(&c.half, &pl, 256, NO_DRIVE, c.chi, c.th, plant);
    let mean = lattice_mean(&pm, c.th);
    let pp = p_places(&pl, 256, NO_DRIVE, c.th);
    let bits = (0..16).all(|p| mean[p].to_bits() == pp[p].to_bits());
    let o = p_modes_plant(&[[0.0; 3]], &pl, 64, NO_DRIVE, c.diag, c.th, plant);
    let origin = o[0].iter().map(|x| (x - 1.0).abs()).fold(0.0, f64::max);
    let o2 = p_modes_plant(&[[0.0; 3]], &pl, 64, NO_DRIVE, c.chi, c.th, plant);
    let origin2 = o2[0].iter().map(|x| (x - 1.0).abs()).fold(0.0, f64::max);
    Out {
        name: "G-VIEW",
        ok: bits && origin <= 1e-15 && origin2 <= 1e-15,
        detail: format!("view C summed in p_places's order equals p_places bit for bit: {}; origin (Phi = 0) P_k(p) = 1: diagonal worst {:.2e}, chi axis worst {:.2e} (bar 1e-15)", bits, origin, origin2),
    }
}

fn gate_comb(c: &Ctx, plant: Plant) -> Out {
    let ks: Vec<[f64; 3]> = c.half[..32].to_vec();
    let (t, n, th) = (128usize, c.chi, c.th);
    let pl_all: Vec<f64> = (0..=15).map(|p| p as f64).collect();
    let pm = p_modes(&ks, &pl_all, t, NO_DRIVE, n, th);
    let mut w1 = 0.0f64;
    let one = p_comb_modes(&ks, &pl_all.iter().map(|&p| vec![(p, 1.0)]).collect::<Vec<_>>(), t, NO_DRIVE, n, th, plant);
    for m in 0..ks.len() {
        for p in 0..16 {
            w1 = w1.max((one[m][p] - pm[m][p]).abs());
        }
    }
    let two = p_comb_modes(&ks, &[vec![(7.0, 0.25), (7.0, 0.5)], vec![(7.0, 0.75)], vec![(2.5, 0.25), (2.5, 0.5)], vec![(2.5, 0.75)]], t, NO_DRIVE, n, th, plant);
    let w2 = (0..ks.len()).map(|m| (two[m][0] - two[m][1]).abs().max((two[m][2] - two[m][3]).abs())).fold(0.0, f64::max);
    let split = p_comb_modes(&ks, &[vec![(7.0, 0.2), (7.0, 0.3), (7.0, 0.5)], vec![(7.0, 0.4), (7.0, 0.6)]], t, NO_DRIVE, n, th, plant);
    let w3 = (0..ks.len()).map(|m| (split[m][0] - pm[m][7]).abs().max((split[m][1] - pm[m][7]).abs())).fold(0.0, f64::max);
    let full = p_comb_modes(&ks, &[(1..=15).map(|p| (p as f64, 1.0)).collect()], t, NO_DRIVE, n, th, plant);
    let sched_h: Vec<(f64, f64)> = (0..t).map(|i| (2.0 / t as f64 * (1.0 + i as f64 / t as f64), 2.0 / t as f64 * (1.5 - i as f64 / t as f64))).collect();
    let mut w4 = 0.0f64;
    for (m, k) in ks.iter().enumerate() {
        let g = gvec(*k);
        let mut f = n;
        for &(delta, h) in &sched_h {
            for i in 0..15 {
                let (s, cc) = (delta * g[i]).sin_cos();
                let (x, y) = (f[0], f[1]);
                f[0] = cc * x - s * y;
                f[1] = s * x + cc * y;
                let e = (-h).exp();
                let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                for q in 0..3 {
                    f[q] = n[q] * d + e * (f[q] - n[q] * d);
                }
            }
        }
        w4 = w4.max((f[0] * n[0] + f[1] * n[1] + f[2] * n[2] - full[m][0]).abs());
    }
    let ok = w1 <= 1e-12 && w2 <= 1e-12 && w3 <= 1e-12 && w4 <= 1e-12;
    Out {
        name: "G-COMB",
        ok,
        detail: format!(
            "{} modes, T={}: one read of factor 1 equals p_modes {:.2e}; two reads (a, b) at one place equal one read a+b {:.2e}; factors summing to one at one place equal the single read {:.2e}; a comb of places 1..15 equals a read after every sub-step {:.2e} (bars 1e-12)",
            ks.len(),
            t,
            w1,
            w2,
            w3,
            w4
        ),
    }
}

fn gate_den(c: &Ctx, plant: Plant) -> Out {
    let list = held_list(c.l, plant, c.th);
    let ks = ks_of(&list);
    let sh = share_modes(&ks, &[1.0], &Ladder::staked(), NO_DRIVE, c.chi, c.th, plant);
    let mut bad = 0usize;
    let mut unsh: BTreeMap<Vec<usize>, usize> = BTreeMap::new();
    for (m, h) in list.iter().enumerate() {
        if sh.shareable(m) {
            if sh.d15[m].abs() < 1e-12 {
                bad += 1;
            }
        } else {
            *unsh.entry(h.places.clone()).or_insert(0) += 1;
        }
    }
    let nun: usize = unsh.values().sum();
    Out { name: "G-DEN", ok: bad == 0, detail: format!("{} modes classified; not shareable {} {:?}; shareable with |D_k(15)| < 1e-12: {}", list.len(), nun, unsh, bad) }
}

fn gate_wt(c: &Ctx, plant: Plant) -> Out {
    let mut worst_lo = f64::INFINITY;
    let mut worst_hi = f64::NEG_INFINITY;
    let mut sum_min = f64::INFINITY;
    let first_multi = c.held.iter().position(|h| h.places.len() > 1);
    let mut ok = true;
    for (hi, h) in c.held.iter().enumerate() {
        let a: Vec<f64> = if plant == Plant::SignedCos {
            h.places
                .iter()
                .enumerate()
                .map(|(i, &p)| {
                    let v = place_a_signed(h.k, p);
                    if Some(hi) == first_multi && i == 0 {
                        -v
                    } else {
                        v
                    }
                })
                .collect()
        } else {
            place_weights(h.k, &h.places).iter().map(|x| x.0).collect()
        };
        for &x in &a {
            worst_lo = worst_lo.min(x);
            worst_hi = worst_hi.max(x);
            if !(x >= 1.0 - 1e-9 && x <= 1.0) {
                ok = false;
            }
        }
        let s: f64 = a.iter().sum();
        sum_min = sum_min.min(s);
        if !(s > 0.0) {
            ok = false;
        }
    }
    Out { name: "G-WT", ok, detail: format!("{} patterns: a_i in [{:.12}, {:.12}] (bar [1-1e-9, 1]); smallest sum of a_j {:.6}", c.held.len(), worst_lo, worst_hi, sum_min) }
}

fn gate_d(c: &Ctx, plant: Plant) -> Out {
    let words = [5.0, 10.0];
    let ts = [512usize, 1024];
    let th = c.th;
    let base = lattice_f(&c.half, &words, &ts, NO_DRIVE, c.chi, th, Plant::None);
    let mut worst = 0.0f64;
    let mut ratio_dev = 0.0f64;
    let mut z1_first = (0.0, 0.0);
    for a in 0..3 {
        let axes_a = if plant == Plant::DriveAllAlike { [true; 3] } else { ax(a) };
        let z = zfit_lattice_modes(&c.half, &words, 0.05, axes_a, &base, &ts, th, plant);
        let z3 = [z[0], (z[1].0 - z[0].0, z[1].1 - z[0].1), (-z[1].0, -z[1].1)];
        for i in 0..3 {
            worst = worst.max((z3[i].0 - DIAL2_Z[a][i].0).abs()).max((z3[i].1 - DIAL2_Z[a][i].1).abs());
        }
        if a == 0 {
            z1_first = z3[0];
        }
        let eps_lo = if plant == Plant::EpsMislabel { 0.05 } else { 0.025 };
        let zl = zfit_lattice_modes(&c.half, &words, eps_lo, axes_a, &base, &ts, th, plant);
        for w in 0..2 {
            ratio_dev = ratio_dev.max((zlen(z[w]) / zlen(zl[w]) - 2.0).abs());
        }
    }
    let mut shift = 0.0f64;
    for i in 0..4 {
        let f = lattice_f(&c.half, &words, &ts, Drive { eps: 0.05, axes: [true; 3], swing: Some((4.0, i as f64 * PI / 2.0)) }, c.chi, th, Plant::None);
        shift = shift.max((f[0] - base[0]).abs()).max((f[1] - base[1]).abs());
    }
    let ok = worst < BAR_WORDS && shift < 0.0007 && ratio_dev < 1e-3;
    Out {
        name: "G-D the drive at the words",
        ok,
        detail: format!(
            "largest |z - DIAL-2's z| {:.3e} (bar 2e-6; axis 1 z_1 = ({:+.6}, {:+.6})); all three axes alike move F(5), F(10) by at most {:.6} (bar 0.0007); |z|(0.05)/|z|(0.025) at the words: largest |ratio - 2| {:.2e} (bar 1e-3)",
            worst, z1_first.0, z1_first.1, shift, ratio_dev
        ),
    }
}

/// G-N1 (added by amendment 1's MS-5): the unit-width comb honours the places. For every multi-place pattern whose one-place shares differ
/// by at least 3 bars, the comb at the pattern's places and the comb with every tooth at its first place must differ by at least 3 bars.
fn gate_n1(c: &Ctx, plant: Plant) -> Out {
    let idx: Vec<usize> = (0..c.held.len()).filter(|&i| c.held[i].places.len() >= 2).collect();
    let sub: Vec<HeldMode> = idx.iter().map(|&i| c.held[i].clone()).collect();
    let ks = ks_of(&sub);
    let lad = Ladder::staked();
    let sh = share_modes(&ks, &places_1_14(), &lad, NO_DRIVE, c.chi, c.th, Plant::None);
    let ones: Vec<Vec<(f64, f64)>> = sub.iter().map(|h| h.places.iter().map(|&p| (p as f64, 1.0)).collect()).collect();
    let firsts: Vec<Vec<(f64, f64)>> = sub.iter().map(|h| h.places.iter().map(|_| (h.places[0] as f64, 1.0)).collect()).collect();
    let (a2, a1) = comb_shares(&ks, &ones, &lad, NO_DRIVE, c.chi, c.th, plant, &sh);
    let (b2, b1) = comb_shares(&ks, &firsts, &lad, NO_DRIVE, c.chi, c.th, Plant::None, &sh);
    let (mut tested, mut bad) = (0usize, 0usize);
    for m in 0..sub.len() {
        if !sh.shareable(m) {
            continue;
        }
        let h = &sub[m];
        let spread = h.places.iter().map(|&p| (sh.f[m][p - 1] - sh.f[m][h.places[0] - 1]).abs()).fold(0.0, f64::max);
        let bar = bar_of(sh.rem[m][h.places[0] - 1].max((a2[m] - a1[m]).abs()).max((b2[m] - b1[m]).abs()));
        if spread < 3.0 * bar {
            continue;
        }
        tested += 1;
        if (a2[m] - b2[m]).abs() < 3.0 * bar {
            bad += 1;
        }
    }
    Out { name: "G-N1", ok: bad == 0 && tested > 0, detail: format!("{} multi-place patterns, {} with place spread >= 3 bars; unit comb equal to the all-at-first-place comb within 3 bars: {}", sub.len(), tested, bad) }
}

const GATE_NAMES: [&str; 13] = ["G-A", "G-X", "G-ORB", "G-W", "G-THM", "G-REF", "G-ID", "G-VIEW", "G-COMB", "G-DEN", "G-WT", "G-D", "G-N1"];

fn run_gate(name: &str, c: &Ctx, plant: Plant) -> Out {
    match name {
        "G-A" => gate_a(c, plant),
        "G-X" => gate_x(c, plant),
        "G-ORB" => gate_orb(c, plant),
        "G-W" => gate_w(c, plant),
        "G-THM" => gate_thm(c, plant),
        "G-REF" => gate_ref(c, plant),
        "G-ID" => gate_id(c, plant),
        "G-VIEW" => gate_view(c, plant),
        "G-COMB" => gate_comb(c, plant),
        "G-DEN" => gate_den(c, plant),
        "G-WT" => gate_wt(c, plant),
        "G-N1" => gate_n1(c, plant),
        _ => gate_d(c, plant),
    }
}

/// Runs every gate; prints one line each; returns the names of the red ones.
fn all_gates(c: &Ctx) -> Vec<&'static str> {
    let mut red = Vec::new();
    for g in GATE_NAMES {
        let t0 = Instant::now();
        let o = run_gate(g, c, Plant::None);
        println!("GATE {} {}: {} ({:.1} s)", o.name, ok_str(o.ok), o.detail, t0.elapsed().as_secs_f64());
        if !o.ok {
            red.push(g);
        }
    }
    if red.is_empty() {
        println!("BRANCH gates: GREEN (all {} gates; lattice {})", GATE_NAMES.len(), c.l);
    } else {
        println!("BRANCH gates: B0, instrument fault, nothing is read (red: {})", red.join(", "));
    }
    red
}

// ------------------------------------------------------------------------------------------------------------------------------
// Part B (section 4, 9): the exact table
// ------------------------------------------------------------------------------------------------------------------------------

struct Rec {
    phi: Qs2,
    /// `x_k(p)` for `p = 0..=15`
    x: Vec<Qs2>,
    orbit: usize,
    osize: usize,
}

fn part_b(c: &Ctx) {
    let list = &c.held;
    if !list.iter().all(|h| h.m32.iter().all(|m| m % 4 == 0)) {
        println!("PART-B not run: a held m32 is not a multiple of 4 and the f64 path of section 4 is NOT IMPLEMENTED");
        println!("BRANCH M: not read");
        return;
    }
    let orbs = orbits(list, sigma_cyc::<usize>);
    let mut recs: Vec<Rec> = Vec::new();
    let mut orb_of = vec![(0usize, 0usize); list.len()];
    for (oi, o) in orbs.iter().enumerate() {
        for &m in &o.members {
            orb_of[m] = (oi, o.members.len());
        }
    }
    for (i, h) in list.iter().enumerate() {
        let phi = cum_exact(h.m32, 15).unwrap();
        let x: Vec<Qs2> = (0..=15).map(|p| cum_exact(h.m32, p).unwrap().div(phi)).collect();
        recs.push(Rec { phi, x, orbit: orb_of[i].0, osize: orb_of[i].1 });
    }
    let sh = share_modes(&ks_of(list), &[1.0], &Ladder::staked(), NO_DRIVE, c.chi, c.th, Plant::None);
    println!("PART-B {} held modes, {} orbits ({} of size 3, {} fixed); every held m32 a multiple of 4: the table is exact in Q(sqrt2)", list.len(), orbs.len(), orbs.iter().filter(|o| o.members.len() == 3).count(), orbs.iter().filter(|o| o.members.len() == 1).count());
    // EX-T: the table
    for (i, h) in list.iter().enumerate() {
        let r = &recs[i];
        let w = place_weights(h.k, &h.places);
        let u = place_u(h.k, &h.places);
        let v = group_velocity_beat(h.k);
        let speed = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let held_x: Vec<String> = h.places.iter().map(|&p| format!("p{}:{}", p, fmt_x(r.x[p]))).collect();
        let banked: Vec<String> = h.places.iter().map(|&p| format!("{:.6}", BANKED_F[p])).collect();
        let (cs, n1): (f64, f64) = (h.places.iter().zip(w.iter()).map(|(&p, ww)| ww.1 * r.x[p].to_f64()).sum(), h.places.iter().map(|&p| r.x[p].to_f64()).sum());
        println!(
            "EX-T mode {:2} m32={:?} places={:?} orbit={} size={} period={} |v|={:.6} shareable={} Phi={} ({:.6}) a={:?} w={:?} u={:?} x[held]=[{}] banked=[{}] C={:.6} S1={:.6}",
            i,
            h.m32,
            h.places,
            r.orbit,
            r.osize,
            beat_period(h.m32),
            speed,
            sh.shareable(i),
            r.phi.show(),
            r.phi.to_f64(),
            w.iter().map(|x| format!("{:.12}", x.0)).collect::<Vec<_>>(),
            w.iter().map(|x| format!("{:.9}", x.1)).collect::<Vec<_>>(),
            u.iter().map(|x| format!("{:.6}", x)).collect::<Vec<_>>(),
            held_x.join(", "),
            banked.join(", "),
            cs,
            n1
        );
        let all: Vec<String> = (1..=14).map(|p| format!("{}:{}", p, r.x[p].show())).collect();
        println!("EX-T mode {:2} x_k(p), p=1..14: {}", i, all.join(" "));
    }
    // EX-5
    let mut w_dep = 0usize;
    let mut w_max = 0.0f64;
    for h in list {
        let w = place_weights(h.k, &h.places);
        for x in &w {
            let d = (x.1 - 1.0 / h.places.len() as f64).abs();
            w_max = w_max.max(d);
            if d > 1e-9 {
                w_dep += 1;
            }
        }
    }
    println!("EX-5 place weights: largest |w_i - 1/r| {:.3e}; departures beyond 1e-9: {}", w_max, w_dep);
    // EX-6, EX-1
    for (i, h) in list.iter().enumerate() {
        if recs[i].osize == 1 {
            println!("EX-6 fixed mode m32={:?} places={:?}: x(5) = {}, x(10) = {}", h.m32, h.places, fmt_x(recs[i].x[5]), fmt_x(recs[i].x[10]));
        }
    }
    let third = Qs2::new(1, 0, 3);
    let (mut n_ok, mut n_all) = (0usize, 0usize);
    for (i, _) in list.iter().enumerate() {
        if recs[i].osize == 3 {
            n_all += 1;
            if recs[i].x[5] == third {
                n_ok += 1;
            }
        }
    }
    println!("EX-1 x_k(5) = 1/3 exactly for {} of {} modes not fixed by sigma", n_ok, n_all);
    // M line
    let one: Vec<usize> = (0..list.len()).filter(|&i| list[i].places.len() == 1).collect();
    let (mut l_cnt, mut th_cnt) = (0usize, 0usize);
    for &i in &one {
        let p = list[i].places[0];
        let x = recs[i].x[p];
        let l = (x.to_f64() - BANKED_F[p]).abs() <= BAR_WORDS;
        let tt = x.is_multiple_of_third();
        l_cnt += l as usize;
        th_cnt += tt as usize;
        println!("M mode {:2} m32={:?} place {} x = {} banked F = {:.6} L={} Th={}", i, list[i].m32, p, fmt_x(x), BANKED_F[p], l, tt);
    }
    let branch = |l: usize, t: usize, n: usize| -> &'static str {
        if l == n {
            "M-LATTICE"
        } else if t == n {
            "M-THIRDS"
        } else if l == 0 {
            "M-GEOMETRIC"
        } else {
            "M-UNLISTED"
        }
    };
    println!("M one-place patterns {}: L for {}, Th for {}", one.len(), l_cnt, th_cnt);
    println!("BRANCH M: {}", branch(l_cnt, th_cnt, one.len()));
    // M/O
    let mut mo_l = 0usize;
    let mut mo_t = 0usize;
    let mut mo_n = 0usize;
    for (oi, o) in orbs.iter().enumerate() {
        if o.members.len() == 3 && o.members.iter().all(|&m| list[m].places.len() == 1) {
            let mut acc = Qs2::ZERO;
            let mut bf = 0.0;
            for &m in &o.members {
                let p = list[m].places[0];
                acc = acc.add(recs[m].x[p]);
                bf += BANKED_F[p] / 3.0;
            }
            let own = acc.div(Qs2::int(3));
            let l = (own.to_f64() - bf).abs() <= BAR_WORDS;
            let tt = own.is_multiple_of_third();
            mo_n += 1;
            mo_l += l as usize;
            mo_t += tt as usize;
            println!("M/O orbit {} members {:?} places {:?} F_O^own = {} mean banked F = {:.6} L={} Th={}", oi, o.members, o.members.iter().map(|&m| list[m].places[0]).collect::<Vec<_>>(), fmt_x(own), bf, l, tt);
        }
    }
    println!("BRANCH M/O: {} ({} one-place size-3 orbits, L for {}, Th for {})", branch(mo_l, mo_t, mo_n).replace("M-", "M/O-"), mo_n, mo_l, mo_t);
    // C line
    let multi: Vec<usize> = (0..list.len()).filter(|&i| list[i].places.len() >= 2).collect();
    let (mut n_one, mut n_frame, mut n_nei) = (0usize, 0usize, 0usize);
    let (mut a_one, mut a_frame, mut a_nei) = (0usize, 0usize, 0usize);
    for &i in &multi {
        let h = &list[i];
        let xs: Vec<Qs2> = h.places.iter().map(|&p| recs[i].x[p]).collect();
        let is_one = xs.iter().all(|x| *x == xs[0]);
        let ys: Vec<Qs2> = h.places.iter().zip(xs.iter()).map(|(&p, x)| x.sub(Qs2::new((p / 5) as i128, 0, 3))).collect();
        let is_frame = !is_one && ys.iter().all(|y| *y == ys[0]);
        let class = if is_one {
            "ONE"
        } else if is_frame {
            "FRAME"
        } else {
            "NEITHER"
        };
        let w = place_weights(h.k, &h.places);
        let cs: f64 = xs.iter().zip(w.iter()).map(|(x, ww)| ww.1 * x.to_f64()).sum();
        let n1: f64 = xs.iter().map(|x| x.to_f64()).sum();
        println!("C mode {:2} m32={:?} places {:?} x = [{}] {} C = {:.6} S1 = {:.6}", i, h.m32, h.places, xs.iter().map(|x| fmt_x(*x)).collect::<Vec<_>>().join(", "), class, cs, n1);
        let tgt = if h.places.len() == 3 { (&mut a_one, &mut a_frame, &mut a_nei) } else { (&mut n_one, &mut n_frame, &mut n_nei) };
        match class {
            "ONE" => *tgt.0 += 1,
            "FRAME" => *tgt.1 += 1,
            _ => *tgt.2 += 1,
        }
    }
    let (t_one, t_frame, t_nei) = (n_one + a_one, n_frame + a_frame, n_nei + a_nei);
    println!("C two-place patterns: ONE {}, FRAME {}, NEITHER {}; the three-place patterns alone: ONE {}, FRAME {}, NEITHER {}", n_one, n_frame, n_nei, a_one, a_frame, a_nei);
    let cb = if t_one == multi.len() {
        "C-ONE"
    } else if t_nei == 0 && t_frame >= 1 {
        "C-FRAME"
    } else if t_one + t_frame == 0 {
        "C-MEAN"
    } else {
        "C-UNLISTED"
    };
    println!("BRANCH C: {} ({} patterns: ONE {}, FRAME {}, NEITHER {})", cb, multi.len(), t_one, t_frame, t_nei);
    // C/O
    for (oi, o) in orbs.iter().enumerate() {
        if o.members.len() == 3 && o.members.iter().all(|&m| list[m].places.len() >= 2) {
            let (mut co, mut no) = (0.0, 0.0);
            for &m in &o.members {
                let w = place_weights(list[m].k, &list[m].places);
                co += list[m].places.iter().zip(w.iter()).map(|(&p, ww)| ww.1 * recs[m].x[p].to_f64()).sum::<f64>() / 3.0;
                no += list[m].places.iter().map(|&p| recs[m].x[p].to_f64()).sum::<f64>() / 3.0;
            }
            println!("C/O orbit {} members {:?} C_O = {:.6} S1_O = {:.6}", oi, o.members, co, no);
        }
    }
    // ORB line
    let (mut holds, mut norb) = (0usize, 0usize);
    for (oi, o) in orbs.iter().enumerate() {
        if o.members.len() != 3 || o.open {
            continue;
        }
        norb += 1;
        let phi = recs[o.members[0]].phi;
        let fo: Vec<Qs2> = (0..=15)
            .map(|p| {
                let mut acc = Qs2::ZERO;
                for &m in &o.members {
                    acc = acc.add(cum_exact(list[m].m32, p).unwrap());
                }
                acc.div(Qs2::int(3).mul(phi))
            })
            .collect();
        let ok = fo[5] == Qs2::new(1, 0, 3) && fo[10] == Qs2::new(2, 0, 3) && (0..15usize).all(|p| fo[p] == fo[p % 5].add(Qs2::new((p / 5) as i128, 0, 3)));
        holds += ok as usize;
        println!("ORB orbit {} F_O(p), p=1..14: {} holds={}", oi, (1..=14).map(|p| format!("{}:{}", p, fo[p].show())).collect::<Vec<_>>().join(" "), ok);
    }
    let ob = if holds == norb && norb > 0 {
        "ORB-HOLDS"
    } else if holds == 0 {
        "ORB-NONE"
    } else {
        "ORB-SOME"
    };
    println!("BRANCH ORB: {} ({} of {} size-3 orbits)", ob, holds, norb);
    // the half-offset orbits: f64 only, settle nothing
    println!("ORB (half-offset lattice) {} orbits printed by G-W (b); f64 bound 1e-13, settles nothing", half_orbits().len());
}

// ------------------------------------------------------------------------------------------------------------------------------
// Part C (section 5): the measurements
// ------------------------------------------------------------------------------------------------------------------------------

struct ChiRes {
    c2: Vec<Vec<(f64, f64)>>,
    c1: Vec<Vec<(f64, f64)>>,
    f2: Vec<Vec<f64>>,
    ok: Vec<bool>,
}

fn chi_block(ks: &[[f64; 3]], a: usize, eps: f64, level: usize, c: &Ctx) -> ChiRes {
    let pl = places_1_14();
    let lad = Ladder::level(level);
    let base = share_modes(ks, &pl, &lad, NO_DRIVE, c.chi, c.th, Plant::None);
    let drv: Vec<Shares> = (0..4).map(|i| share_modes(ks, &pl, &lad, Drive { eps, axes: ax(a), swing: Some((4.0, i as f64 * PI / 2.0)) }, c.chi, c.th, Plant::None)).collect();
    let mut r = ChiRes { c2: Vec::new(), c1: Vec::new(), f2: base.f.clone(), ok: (0..ks.len()).map(|m| base.shareable(m)).collect() };
    for m in 0..ks.len() {
        let mut row2 = Vec::new();
        let mut row1 = Vec::new();
        for pi in 0..pl.len() {
            let v2: Vec<f64> = (0..4).map(|i| drv[i].f[m][pi] - base.f[m][pi]).collect();
            let v1: Vec<f64> = (0..4).map(|i| drv[i].f1[m][pi] - base.f1[m][pi]).collect();
            row2.push(((v2[0] - v2[2]) / 2.0, (v2[1] - v2[3]) / 2.0));
            row1.push(((v1[0] - v1[2]) / 2.0, (v1[1] - v1[3]) / 2.0));
        }
        r.c2.push(row2);
        r.c1.push(row1);
    }
    r
}

fn norm2(a: (f64, f64)) -> f64 {
    (a.0 * a.0 + a.1 * a.1).sqrt()
}

#[derive(Clone, Debug)]
struct Read {
    unread: Option<&'static str>,
    rho: (f64, f64),
    rho_rem: f64,
    pfit: usize,
    nread: usize,
    fails: Vec<(usize, f64, f64)>,
    unresolved: usize,
    /// some place is below 3 bars because the bar is set by the ladder disagreement (T may move up)
    escalate: bool,
}

/// MS-1 on one `(mode, axis)`: `rho` fitted at the smallest held place; the profile `chi(p)` against `rho s(p)` at every place `1..14`.
fn ms1_eval(h: &HeldMode, a: usize, row2: &[(f64, f64)], row1: &[(f64, f64)], f2: &[f64], ok: bool) -> Read {
    let mut r = Read { unread: None, rho: (0.0, 0.0), rho_rem: 0.0, pfit: h.places[0], nread: 0, fails: Vec::new(), unresolved: 0, escalate: false };
    let g15 = g_axis(h.k, a, 15);
    let phi: f64 = gvec(h.k).iter().sum();
    if !ok || f2[r.pfit - 1].is_nan() {
        r.unread = Some("not shareable");
        return r;
    }
    if g15.abs() < 1e-12 {
        r.unread = Some("G_a(15) = 0");
        return r;
    }
    let s = |p: usize| (g_axis(h.k, a, p) - f2[p - 1] * g15) / phi;
    let sfit = s(r.pfit);
    if sfit.abs() < 1e-3 {
        r.unread = Some("|s(p_fit)| < 1e-3");
        return r;
    }
    let cf = row2[r.pfit - 1];
    r.rho = (cf.0 / sfit, cf.1 / sfit);
    let df = row1[r.pfit - 1];
    r.rho_rem = ((cf.0 - df.0).abs().max((cf.1 - df.1).abs())) / sfit.abs();
    for p in 1..=14usize {
        if p == r.pfit {
            continue;
        }
        let ch = row2[p - 1];
        let rem = (ch.0 - row1[p - 1].0).abs().max((ch.1 - row1[p - 1].1).abs());
        let bar = bar_of(rem);
        let pred = (r.rho.0 * s(p), r.rho.1 * s(p));
        let cand = pred.0.abs().max(pred.1.abs());
        if cand < 3.0 * bar {
            r.unresolved += 1;
            if 10.0 * rem > BAR_WORDS {
                r.escalate = true;
            }
            continue;
        }
        r.nread += 1;
        let err = (ch.0 - pred.0).abs().max((ch.1 - pred.1).abs());
        if err > bar {
            r.fails.push((p, err, bar));
        }
    }
    r
}

fn measure(c: &Ctx) {
    let list = &c.held;
    let ks = ks_of(list);
    let eps = 0.0125;
    let nm = list.len();
    let mut reads: Vec<Vec<Read>> = Vec::new();
    // level 0 for every (mode, axis), then the resolution rule: T up by factors of 4 where the bar is the ladder's
    for a in 0..3 {
        let blk = chi_block(&ks, a, eps, 0, c);
        reads.push((0..nm).map(|m| ms1_eval(&list[m], a, &blk.c2[m], &blk.c1[m], &blk.f2[m], blk.ok[m])).collect());
    }
    for level in 1..=2usize {
        for a in 0..3 {
            let todo: Vec<usize> = (0..nm).filter(|&m| reads[a][m].unread.is_none() && reads[a][m].escalate).collect();
            if todo.is_empty() {
                continue;
            }
            let sub: Vec<[f64; 3]> = todo.iter().map(|&m| ks[m]).collect();
            let blk = chi_block(&sub, a, eps, level, c);
            println!("MS-1 resolution rule: axis {} level {} (T up to {}): {} modes re-read", a + 1, level, Ladder::level(level).t2[2], todo.len());
            for (j, &m) in todo.iter().enumerate() {
                reads[a][m] = ms1_eval(&list[m], a, &blk.c2[j], &blk.c1[j], &blk.f2[j], blk.ok[j]);
            }
        }
    }
    let (mut n_read_mode_axis, mut n_unread, mut n_places, mut n_unres_final, mut n_fail) = (0usize, 0usize, 0usize, 0usize, 0usize);
    for a in 0..3 {
        for m in 0..nm {
            let r = &reads[a][m];
            match r.unread {
                Some(why) => {
                    n_unread += 1;
                    println!("MS-1 mode {:2} axis {} unread: {}", m, a + 1, why);
                }
                None => {
                    n_read_mode_axis += 1;
                    n_places += r.nread;
                    if r.escalate {
                        n_unres_final += 1;
                    }
                    n_fail += r.fails.len();
                    println!(
                        "MS-1 mode {:2} axis {} p_fit {} rho = ({:+.6e}, {:+.6e}) rho ladder {:.1e}; places read {}, below 3 bars {}, failing {}{}",
                        m,
                        a + 1,
                        r.pfit,
                        r.rho.0,
                        r.rho.1,
                        r.rho_rem,
                        r.nread,
                        r.unresolved,
                        r.fails.len(),
                        r.fails.iter().map(|f| format!(" [p={} err {:.2e} bar {:.2e}]", f.0, f.1, f.2)).collect::<String>()
                    );
                }
            }
        }
    }
    println!("MS-1 summary: (mode, axis) read {}, unread {}; places read {}; failing reads {}; still limited by the ladder at T=65536 (UNRESOLVED) {}", n_read_mode_axis, n_unread, n_places, n_fail, n_unres_final);
    let b1 = if n_places == 0 {
        "AB-INDEPENDENT (no read resolved: nothing could be linked; RULING NEEDED)"
    } else if n_fail == 0 {
        "AB-LINKED"
    } else {
        "AB-INDEPENDENT"
    };
    println!("BRANCH MS-1: {}", b1);

    // MS-2: modes of equal Phi (exact), same axis
    let phis: Vec<Option<Qs2>> = list.iter().map(|h| cum_exact(h.m32, 15)).collect();
    let (mut npairs, mut nfail2) = (0usize, 0usize);
    for a in 0..3 {
        for i in 0..nm {
            for j in (i + 1)..nm {
                if phis[i].is_none() || phis[i] != phis[j] || reads[a][i].unread.is_some() || reads[a][j].unread.is_some() {
                    continue;
                }
                let (ri, rj) = (&reads[a][i], &reads[a][j]);
                let bar = bar_of(ri.rho_rem.max(rj.rho_rem));
                let d = (ri.rho.0 - rj.rho.0).abs().max((ri.rho.1 - rj.rho.1).abs());
                npairs += 1;
                if d > bar {
                    nfail2 += 1;
                    println!("MS-2 FAIL axis {} modes {} and {} (Phi = {}): |rho - rho'| {:.3e} bar {:.3e}", a + 1, i, j, phis[i].unwrap().show(), d, bar);
                }
            }
        }
    }
    println!("MS-2 pairs of held modes with equal Phi (exact) and the same axis, both read: {}; failing {}", npairs, nfail2);
    println!("BRANCH MS-2: {}", if npairs == 0 { "RHO-NOPAIR" } else if nfail2 == 0 { "RHO-HOLDS" } else { "RHO-FAILS" });

    // MS-3: linear range
    let mut n_read3 = 0usize;
    let mut n_unread3 = 0usize;
    let mut outside: Vec<String> = Vec::new();
    let mut ratio_scaling: Vec<f64> = Vec::new();
    let mut worst_d = 0.0f64;
    for a in 0..3 {
        let b1 = chi_block(&ks, a, 0.0125, 0, c);
        let b2 = chi_block(&ks, a, 0.025, 0, c);
        let b3 = chi_block(&ks, a, 0.05, 0, c);
        for m in 0..nm {
            if !b1.ok[m] {
                continue;
            }
            for p in 1..=14usize {
                let (x1, y1) = (b1.c2[m][p - 1], b1.c1[m][p - 1]);
                let (x2, y2) = (b2.c2[m][p - 1], b2.c1[m][p - 1]);
                let (x3, _) = (b3.c2[m][p - 1], b3.c1[m][p - 1]);
                let rem1 = norm2((x1.0 - y1.0, x1.1 - y1.1));
                if !(norm2(x1) > 100.0 * rem1) || rem1 == 0.0 && norm2(x1) == 0.0 {
                    n_unread3 += 1;
                    continue;
                }
                let r2 = norm2(x2) / norm2(x1);
                let r1 = norm2(y2) / norm2(y1);
                let d = (r2 - 2.0).abs();
                let bound = 1e-3f64.max(10.0 * (r2 - r1).abs());
                n_read3 += 1;
                worst_d = worst_d.max(d);
                if d > bound {
                    outside.push(format!("mode {} axis {} place {} d(0.0125) {:.3e} bound {:.3e}", m, a + 1, p, d, bound));
                }
                let d2 = (norm2(x3) / norm2(x2) - 2.0).abs();
                if d > 1e-9 {
                    ratio_scaling.push(d2 / d);
                }
            }
        }
    }
    for s in &outside {
        println!("MS-3 outside: {}", s);
    }
    ratio_scaling.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let med = if ratio_scaling.is_empty() { f64::NAN } else { ratio_scaling[ratio_scaling.len() / 2] };
    println!("MS-3 reads {} (unread {}); largest d(0.0125) {:.3e}; median d(0.025)/d(0.0125) {:.3} (a d proportional to eps^2 gives 4); outside the bound {}", n_read3, n_unread3, worst_d, med, outside.len());
    println!("BRANCH MS-3: {}", if n_read3 == 0 || outside.len() == n_read3 { "LIN-NONE" } else if outside.is_empty() { "LIN-ALL" } else { "LIN-SOME" });

    ms5(c);
    c5(c);
}

/// MS-5 (amendment 1): `N1_k(S)/S1_k(S)` for every multi-place pattern, `N1` the measured unit-width comb, `S1` the exact plain sum.
fn ms5(c: &Ctx) {
    let idx: Vec<usize> = (0..c.held.len()).filter(|&i| c.held[i].places.len() >= 2).collect();
    let sub: Vec<HeldMode> = idx.iter().map(|&i| c.held[i].clone()).collect();
    let ks = ks_of(&sub);
    let lad = Ladder::staked();
    let sh = share_modes(&ks, &[1.0], &lad, NO_DRIVE, c.chi, c.th, Plant::None);
    let ones: Vec<Vec<(f64, f64)>> = sub.iter().map(|h| h.places.iter().map(|&p| (p as f64, 1.0)).collect()).collect();
    let (n2, n1) = comb_shares(&ks, &ones, &lad, NO_DRIVE, c.chi, c.th, Plant::None, &sh);
    // (pattern id, r, Phi exact, ratio, ratio bar)
    let mut rows: Vec<(usize, usize, Option<Qs2>, f64, f64, bool)> = Vec::new();
    for (j, h) in sub.iter().enumerate() {
        let phi = cum_exact(h.m32, 15);
        let s1: f64 = h.places.iter().map(|&p| x_exact(h.m32, p).map(|x| x.to_f64()).unwrap_or(f64::NAN)).sum();
        let (r2, r1) = (n2[j] / s1, n1[j] / s1);
        let bar = bar_of((r2 - r1).abs());
        let ok = sh.shareable(j);
        println!("MS-5 pattern {} r={} places {:?} Phi={} ratio N1/S1 = {:.6} (bar {:.2e}){}", idx[j], h.places.len(), h.places, phi.map(|p| format!("{} ({:.6})", p.show(), p.to_f64())).unwrap_or_default(), r2, bar, if ok { "" } else { " not shareable" });
        rows.push((idx[j], h.places.len(), phi, r2, bar, ok));
    }
    // N1-TOTAL: within every group of equal (r, Phi) the ratios agree to the bar; N1-PLACES: some group disagrees;
    // N1-UNLISTED: no group holds two shareable patterns, so the question is not put.
    let mut groups: BTreeMap<(usize, String), Vec<usize>> = BTreeMap::new();
    for (i, r) in rows.iter().enumerate() {
        if let (true, Some(phi)) = (r.5, r.2) {
            groups.entry((r.1, phi.show())).or_default().push(i);
        }
    }
    let (mut multi, mut broken) = (0usize, 0usize);
    for ((r, phi), g) in &groups {
        if g.len() < 2 {
            continue;
        }
        multi += 1;
        let (lo, hi) = (g.iter().map(|&i| rows[i].3).fold(f64::INFINITY, f64::min), g.iter().map(|&i| rows[i].3).fold(f64::NEG_INFINITY, f64::max));
        let bar = g.iter().map(|&i| rows[i].4).fold(0.0, f64::max);
        let bad = hi - lo > bar;
        broken += bad as usize;
        println!("MS-5 group r={} Phi={}: {} patterns, ratio {:.6}..{:.6} spread {:.2e} bar {:.2e}{}", r, phi, g.len(), lo, hi, hi - lo, bar, if bad { " DEPENDS ON PLACES" } else { "" });
    }
    let b = if multi == 0 { "N1-UNLISTED" } else if broken == 0 { "N1-TOTAL" } else { "N1-PLACES" };
    println!("BRANCH MS-5: {} ({} patterns, {} groups of equal (r, Phi) with two or more, {} depend on the places)", b, rows.len(), multi, broken);
}

/// MS-4 (section 11): C5 rerun at three eps pairs.
fn c5(c: &Ctx) {
    let th = c.th;
    let pl = places_1_14();
    let dev = |ts: &[usize], hi: f64, lo: f64| -> (f64, usize, usize) {
        let idx: Vec<usize> = (0..ts.len()).collect();
        let bt = dtable(&pl, ts, NO_DRIVE, th);
        let base: Vec<f64> = (0..14).map(|i| bt.f(i, &idx)).collect();
        let (mut w, mut wp, mut wa) = (0.0f64, 0usize, 0usize);
        for a in 0..3 {
            let zh = zfit_places_ts(&pl, hi, ax(a), &base, ts, th);
            let zl = zfit_places_ts(&pl, lo, ax(a), &base, ts, th);
            for i in 0..14 {
                let d = (zlen(zh[i]) / zlen(zl[i]) - 2.0).abs();
                if d > w {
                    w = d;
                    wp = i + 1;
                    wa = a + 1;
                }
            }
        }
        (w, wp, wa)
    };
    let pairs = [(0.05, 0.025, 2.670e-3), (0.025, 0.0125, 6.68e-4), (0.0125, 0.00625, 1.67e-4)];
    let mut dv = Vec::new();
    for &(hi, lo, pred) in &pairs {
        let (w, p, a) = dev(&[512, 1024], hi, lo);
        let (w2, _, _) = dev(&[1024, 2048], hi, lo);
        let e = (w - w2).abs();
        println!("MS-4 pair ({}, {}): worst | |z|({})/|z|({}) - 2 | = {:.3e} at place {} axis {} (T=512,1024); one doubling up {:.3e}; ladder disagreement e = {:.2e}; record/prediction {:.3e}", hi, lo, hi, lo, w, p, a, w2, e, pred);
        dv.push((w, e));
    }
    let band = |centre: f64, e: f64, meas: f64| -> bool {
        let u = (0.1 * centre).max(10.0 * e);
        (meas - centre).abs() <= u
    };
    let (d2, e2) = dv[1];
    let (d3, e3) = dv[2];
    let quad = band(6.68e-4, e2, d2) && band(1.67e-4, e3, d3);
    let first = band(1.34e-3, e2, d2) && band(6.7e-4, e3, d3);
    let floor = d3 >= 0.9 * d2;
    println!("MS-4 bands: quadratic [6.68e-4, 1.67e-4], first-order [1.34e-3, 6.7e-4], half-width max(10 % of the prediction, 10 e)");
    let b = if quad {
        "C5-quadratic"
    } else if first {
        "C5-first-order"
    } else if floor {
        "C5-floor"
    } else {
        "C5-UNLISTED"
    };
    println!("BRANCH MS-4: {} (C5 at (0.025, 0.0125): {:.3e} against the bar 1e-3: {})", b, d2, if d2 < 1e-3 { "MET" } else { "NOT MET" });
}

// ------------------------------------------------------------------------------------------------------------------------------
// plants (section 10)
// ------------------------------------------------------------------------------------------------------------------------------

const PLANT_GATE: [&str; 21] = ["G-W", "G-ID", "G-W", "G-A", "G-A", "G-A", "G-X", "G-COMB", "G-COMB", "G-D", "G-D", "G-D", "G-A", "G-ORB", "G-W", "G-VIEW", "G-REF", "G-THM", "G-THM", "G-WT", "G-N1"];
const PLANT_FAULT: [&str; 21] = [
    "read placed before sub-step p+1 in p_modes",
    "per-mode share normalised by the lattice D(15)",
    "Richardson with the two-point formula labelled three-point",
    "held list taken from e_1 instead of the diagonal",
    "held list built with the product cut to the first p sub-steps",
    "one held mode replaced by a non-held neighbour",
    "lattice-16 list built with k = 2 pi m32/16",
    "a comb of two reads at one place applies one read",
    "comb widths not normalised",
    "drive on all three axes alike",
    "one-sided response, v0 only",
    "second run of the ratio uses eps = 0.05 while labelled 0.025",
    "the origin added to the held list",
    "sigma applied as a swap",
    "orbit members drawn from two different orbits",
    "diagonal view starts f on chi_axis but reads along the diagonal",
    "p_modes reference run with the delta ramp reversed",
    "one sub-step turned about an axis tilted 0.3 rad",
    "read width scaled with the place",
    "a_i the signed cosine, the sign flipped at one place of one pattern",
    "every tooth of the unit-width comb read at the pattern's first place (a place-dependent ratio looks total-only)",
];

fn roman_index(s: &str) -> Option<usize> {
    PLANT_ROMAN.iter().position(|r| *r == s)
}

fn plants(c: &Ctx, which: &str) -> Vec<usize> {
    let sel: Vec<usize> = if which == "all" { (0..21).collect() } else { vec![roman_index(which).unwrap_or_else(|| panic!("no such plant {}", which))] };
    let mut not_convicted = Vec::new();
    for i in sel {
        let t0 = Instant::now();
        let o = run_gate(PLANT_GATE[i], c, PLANTS[i]);
        println!("PLANT ({}) {}: {} by {} ({:.1} s): {}", PLANT_ROMAN[i], PLANT_FAULT[i], if o.ok { "NOT CONVICTED" } else { "CONVICTED" }, PLANT_GATE[i], t0.elapsed().as_secs_f64(), o.detail);
        if o.ok {
            not_convicted.push(i);
        }
    }
    not_convicted
}

// ------------------------------------------------------------------------------------------------------------------------------

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let th: usize = std::env::var("HELD_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(4);
    let mut l = 32usize;
    let mut no_gates = false;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--lattice" => {
                l = args[i + 1].parse().expect("--lattice N");
                i += 1;
            }
            "--no-gates" => no_gates = true,
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    if !(l == 8 || l == 16 || l == 32) {
        eprintln!("--lattice must divide 32 and hold the multiples of 2 pi/8: 8, 16 or 32");
        std::process::exit(2);
    }
    let cmd = pos.first().map(|s| s.as_str()).unwrap_or("gates");
    let ctx = Ctx { l, th, half: half_modes(), held: held_list(l, Plant::None, th), chi: chi_axis(), diag: read_axes()[3].1 };
    println!("HELD-CHARGE-1 {} lattice {} threads {}", cmd, l, th);
    match cmd {
        "gates" => {
            all_gates(&ctx);
        }
        "exact" | "measure" => {
            if !no_gates {
                let red = all_gates(&ctx);
                if !red.is_empty() {
                    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
                    return;
                }
            }
            if cmd == "exact" {
                part_b(&ctx);
            } else {
                measure(&ctx);
            }
        }
        "plants" => {
            let which = pos.get(1).map(|s| s.as_str()).unwrap_or("all");
            let nc = plants(&ctx, which);
            if nc.is_empty() {
                println!("BRANCH plants: every plant convicted by its named check");
            } else {
                println!("BRANCH plants: B0, instrument fault, not convicted: {}", nc.iter().map(|&i| format!("({})", PLANT_ROMAN[i])).collect::<Vec<_>>().join(" "));
            }
        }
        _ => {
            eprintln!("usage: held_charge1 gates|exact|measure|plants [i..xx|all] [--lattice N] [--no-gates]");
            std::process::exit(2);
        }
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
}

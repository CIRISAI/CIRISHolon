//! HELD-READS-1: does reading at a point of the cycle, or at a harmonic of it, make a new stable form?
//! Stake `conformance/omega/HELD_READS1_STAKE.md` (frozen). The instrument is `holon_closure::held_reads`; this file runs the gates, then the
//! null reads, then the result rows, prints every table in the stake's order and evaluates each staked prediction.
//!
//! Usage:  held_reads1 [LATTICE] [--threads N] [--max-beats M]     (LATTICE defaults to the staked 32)
//!         held_reads1 plant <i|ii|iii|iv|v|vi|vii|ix|x|xi|xii|xiii|xiv|xiv-word> [LATTICE]    (each plant is its own run)
//! The tick rows (G2, G8, C3, plant viii) are `cargo run --release -p holon-baryo --example held_ticks1` (the dependency runs that way).
//! Deterministic: no randomness, no clock in the output except the final seconds line.
use holon_closure::held_reads::*;
use std::time::Instant;

const PI: f64 = std::f64::consts::PI;
const A_PUMP: f64 = 0.01;
const WORDS: [usize; 3] = [0, 5, 10];

struct Gates {
    list: Vec<(String, bool)>,
}

impl Gates {
    fn add(&mut self, name: &str, ok: bool, detail: String) {
        println!("{:<44} {}  {}", name, if ok { "green" } else { "RED  " }, detail);
        self.list.push((name.to_string(), ok));
    }
    fn all_green(&self) -> bool {
        self.list.iter().all(|g| g.1)
    }
}

fn met(b: bool) -> &'static str {
    if b {
        "MET"
    } else {
        "NOT MET"
    }
}

struct Ctx {
    l: usize,
    threads: usize,
    staked: bool,
    max_beats: usize,
    half: Lattice,
    full: Lattice,
}

fn add_place(v: &mut Vec<f64>, x: f64) {
    if !v.iter().any(|p| (p - x).abs() < 1e-9) {
        v.push(x);
    }
}

/// The real single-read places of item (b): `p = 15 j/m`, not integer, `m in {2,4,6,7,8}`.
fn real_places() -> Vec<f64> {
    let mut v = Vec::new();
    for m in [2usize, 4, 6, 7, 8] {
        for j in 1..m {
            let p = 15.0 * j as f64 / m as f64;
            if (p - p.round()).abs() > 1e-9 {
                add_place(&mut v, p);
            }
        }
    }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    v
}

/// Every place the charge table needs: the integers `0..=15`, the real single-read places, and `i + f` for G6 (b).
fn charge_places() -> Vec<f64> {
    let mut v: Vec<f64> = (0..=15).map(|i| i as f64).collect();
    for p in real_places() {
        add_place(&mut v, p);
    }
    for i in 0..=14 {
        for f in [0.25, 0.5, 0.75] {
            add_place(&mut v, i as f64 + f);
        }
    }
    v
}

fn pidx(v: &[f64], x: f64) -> usize {
    v.iter().position(|p| (p - x).abs() < 1e-9).expect("place not in the charge table")
}

fn ax(a: usize) -> [bool; 3] {
    [a == 0, a == 1, a == 2]
}

fn class_name(c: usize) -> String {
    if c == 0 {
        "never".to_string()
    } else {
        c.to_string()
    }
}

fn counts_str(c: &[(usize, usize)]) -> String {
    c.iter().map(|(n, k)| format!("{}: {}", class_name(*n), k)).collect::<Vec<_>>().join(", ")
}

/// The swinging drive's fit `z(p)` at the listed places: `((v0 - v2)/2, (v1 - v3)/2)` of `F(phi_i) - F(undriven)` by `E_b` (T = 512, 1024).
fn zfit_places(places: &[f64], eps: f64, axes: [bool; 3], base: &[f64], threads: usize) -> Vec<(f64, f64)> {
    let mut vs: Vec<Vec<f64>> = Vec::new();
    for i in 0..4 {
        let t = dtable(places, &[512, 1024], Drive { eps, axes, swing: Some((4.0, i as f64 * PI / 2.0)) }, threads);
        vs.push((0..places.len()).map(|pi| t.f(pi, &[0, 1]) - base[pi]).collect());
    }
    (0..places.len()).map(|pi| ((vs[0][pi] - vs[2][pi]) / 2.0, (vs[1][pi] - vs[3][pi]) / 2.0)).collect()
}

fn zlen(z: (f64, f64)) -> f64 {
    (z.0 * z.0 + z.1 * z.1).sqrt()
}

/// DIAL-2's printed `z_1, z_2, z_3` (E_b, eps = 0.05, four cycles) for axes 1, 2, 3, G5's targets.
const DIAL2_Z: [[(f64, f64); 3]; 3] = [
    [(0.001764, -0.000511), (-0.003535, 0.001024), (0.001770, -0.000513)],
    [(0.001764, -0.000511), (0.001769, -0.000512), (-0.003533, 0.001022)],
    [(-0.003537, 0.001024), (0.001766, -0.000511), (0.001770, -0.000513)],
];

/// `(max |z - DIAL-2's z| over the three axes and components, the table of fits z1, z2, z3 per axis)` for a drive that acts on `axes_of(a)`.
fn g5_fit(threads: usize, axes_of: &dyn Fn(usize) -> [bool; 3]) -> (f64, Vec<[(f64, f64); 3]>) {
    let w = [5.0, 10.0];
    let base_t = dtable(&w, &[512, 1024], NO_DRIVE, threads);
    let base = [base_t.f(0, &[0, 1]), base_t.f(1, &[0, 1])];
    let mut worst = 0.0f64;
    let mut fits = Vec::new();
    for a in 0..3 {
        let z = zfit_places(&w, 0.05, axes_of(a), &base, threads);
        let z3 = [z[0], (z[1].0 - z[0].0, z[1].1 - z[0].1), (-z[1].0, -z[1].1)];
        for i in 0..3 {
            worst = worst.max((z3[i].0 - DIAL2_Z[a][i].0).abs()).max((z3[i].1 - DIAL2_Z[a][i].1).abs());
        }
        fits.push(z3);
    }
    (worst, fits)
}

/// One flavour row: the run for every group.
fn run_rows(ctx: &Ctx, rows: &[(String, Reads)], pump: Pump, lat: Lattice, bits: &Vec<u32>) -> Vec<Vec<RentRun>> {
    par_map(rows, ctx.threads, |row| {
        let spec = RunSpec { lat, reads: row.1, pump, a_pred: A_PUMP, drift: 0.0, tilt: None, pump_early: false };
        rent_run_groups(&spec, bits.clone(), NGROUPS_CLASS)
    })
}

/// The mode flags by class for the masked rows: `mask[g]` for group `g`.
fn group_counts(lat: Lattice) -> Vec<usize> {
    let bits = class_bits(lat);
    (0..NGROUPS_CLASS).map(|g| bits.iter().filter(|b| *b >> g & 1 == 1).count()).collect()
}

fn group_name(g: usize) -> String {
    if g < 9 {
        format!("frame {}", class_name(CLASSES[g]))
    } else if g < 18 {
        format!("beat {}", class_name(CLASSES[g - 9]))
    } else {
        "all".to_string()
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// phase 1: the census and the gates (and the derived checks, which are gates in the stake's plants table)
// ------------------------------------------------------------------------------------------------------------------------------

struct Data {
    cp: Vec<f64>,
    ch: DTable,
    /// Flavour rows: single reads at the integer places `0..=15`, then the real places, then the combs.
    rows: Vec<(String, Reads)>,
    n_int: usize,
    n_real: usize,
    runs_half: Vec<Vec<RentRun>>,
    runs_full: Vec<Vec<RentRun>>,
    ft: FreeTable,
    free_p: Vec<Vec<Vec<u32>>>,
    n_beats: usize,
    sin_min: f64,
    beat_cls: Vec<usize>,
    frame_cls: Vec<usize>,
}

const COMB_MS: [usize; 8] = [2, 3, 4, 5, 6, 7, 8, 15];

fn phase1(ctx: &Ctx, g: &mut Gates) -> Data {
    let th = ctx.threads;
    println!("=== G7 class census (read first): flavour lattices by period of the frame and of beat P, order {:?} (0 = never)", CLASSES);
    let (frh, bth) = class_labels(ctx.half);
    let (frf, btf) = class_labels(ctx.full);
    let (cfh, cbh, cff, cbf) = (census_counts(&frh), census_counts(&bth), census_counts(&frf), census_counts(&btf));
    println!("  half-offset (4,096 modes): frame {}", counts_str(&cfh));
    println!("                             beat P {}", counts_str(&cbh));
    println!("  full ({} modes):        frame {}", ctx.full.n_modes(), counts_str(&cff));
    println!("                             beat P {}", counts_str(&cbf));
    let want_f = [4usize, 4, 48, 5768, 48, 48, 96, 192, 26560];
    let want_p = [8usize, 8, 72, 720, 72, 96, 192, 384, 31216];
    if ctx.staked {
        let ok = cff.iter().map(|x| x.1).collect::<Vec<_>>() == want_f && cbf.iter().map(|x| x.1).collect::<Vec<_>>() == want_p;
        g.add("G7 census of the full 32-lattice", ok, "equals the table of section 2".to_string());
    } else {
        println!("G7 census: lattice {} is not the staked 32; the section-2 table is not compared", ctx.l);
    }
    let empty = |c: &Vec<(usize, usize)>| c.iter().filter(|x| x.0 != 0).all(|x| x.1 < 8);
    let (eh_f, eh_b) = (empty(&cfh), empty(&cbh));
    println!("  EMPTY rule (fewer than 8 modes): half-offset frame classes all empty: {}; beat classes all empty: {}", eh_f, eh_b);
    println!("  full lattice classes with fewer than 8 modes (masked rows not run): {}",
        cff.iter().filter(|x| x.0 != 0 && x.1 < 8).map(|x| format!("frame {}", x.0)).chain(cbf.iter().filter(|x| x.0 != 0 && x.1 < 8).map(|x| format!("beat {}", x.0))).collect::<Vec<_>>().join(", "));
    if !(eh_f && eh_b) {
        println!("  NOTE: a half-offset class has 8 or more modes; its masked rows run as groups but are not printed (HELD_READS1_CODE_NOTES.md, ambiguity 10)");
    }
    let d6 = cfh.iter().filter(|x| [1usize, 2, 4].contains(&x.0)).all(|x| x.1 == 0);
    g.add("D6 the odd-m lattice has no period 1, 2, 4", d6, format!("half-offset frame counts at 1, 2, 4: {:?}", cfh.iter().filter(|x| [1usize, 2, 4].contains(&x.0)).map(|x| x.1).collect::<Vec<_>>()));
    g.add("D3 (origin) in frame period class 1", frf[0] == 1, format!("the origin's frame period is {}", frf[0]));

    // ---- G1, G6 (examples tier), the charge table
    let cp = charge_places();
    let ch = dtable(&cp, &[256, 512, 1024], NO_DRIVE, th);
    let (f5a, f10a) = (ch.f(pidx(&cp, 5.0), &[0, 1]), ch.f(pidx(&cp, 10.0), &[0, 1]));
    let (f5b, f10b) = (ch.f(pidx(&cp, 5.0), &[0, 1, 2]), ch.f(pidx(&cp, 10.0), &[0, 1, 2]));
    let ok1 = (f5a - 0.333129).abs() < 2e-6 && (f10a - 0.666519).abs() < 2e-6 && (f5b - 0.333334).abs() < 2e-6 && (f10b - 0.666666).abs() < 2e-6;
    g.add("G1 thirds at the words", ok1, format!("T = 256,512: F(5) = {:.6}, F(10) = {:.6} (0.333129, 0.666519); T = 256,512,1024: {:.6}, {:.6} (0.333334, 0.666666); bar 2e-6", f5a, f10a, f5b, f10b));

    let ints: Vec<f64> = (0..=15).map(|i| i as f64).collect();
    let pr = p_places(&ints, 256, NO_DRIVE, th);
    let seq: Vec<f64> = par_map(&(0..=15usize).collect::<Vec<_>>(), th, |&j| p_sequential(j, 256, NO_DRIVE, 1));
    let g6a = (0..=15).map(|i| (pr[i] - seq[i]).abs()).fold(0.0f64, f64::max);
    let m5: Vec<f64> = (1..5).map(|j| 15.0 * j as f64 / 5.0).collect();
    let pm5 = p_places(&m5, 256, NO_DRIVE, th);
    let g6c = (0..4).map(|i| (pm5[i] - seq[3 * (i + 1)]).abs()).fold(0.0f64, f64::max);
    g.add("G6(a) real-place code at p = i equals integer code", g6a < 1e-12, format!("largest difference of P over i = 0..15, T = 256: {:.3e} (bar 1e-12)", g6a));
    g.add("G6(c) m = 5 reads land on p = 3, 6, 9, 12", g6c < 1e-12, format!("largest difference to the integer code: {:.3e} (bar 1e-12)", g6c));
    let f3 = |p: f64| ch.f(pidx(&cp, p), &[0, 1, 2]);
    let diff_ab = |n: usize| (ch.f(n, &[0, 1]) - ch.f(n, &[0, 1, 2])).abs();
    let mut g6b_ok = true;
    let mut g6b_worst = (0.0f64, 0.0f64);
    for i in 0..=14usize {
        for f in [0.25, 0.5, 0.75] {
            let x = i as f64 + f;
            let lin = f3(i as f64) + f * (f3((i + 1) as f64) - f3(i as f64));
            let dev = (f3(x) - lin).abs();
            let bar = 10.0 * diff_ab(pidx(&cp, i as f64)).max(diff_ab(pidx(&cp, (i + 1) as f64)));
            if dev > bar {
                g6b_ok = false;
            }
            if dev / bar.max(1e-300) > g6b_worst.0 / g6b_worst.1.max(1e-300) || g6b_worst.1 == 0.0 {
                g6b_worst = (dev, bar);
            }
        }
    }
    g.add("G6(b) F(i + f) = F(i) + f (F(i+1) - F(i))", g6b_ok, format!("f = 0.25, 0.5, 0.75, every i; tightest cell: deviation {:.3e} against bar {:.3e} (ten times the larger two-point/three-point difference at i, i+1)", g6b_worst.0, g6b_worst.1));

    // ---- G5
    let (z_worst, fits) = g5_fit(th, &|a| ax(a));
    for (a, z) in fits.iter().enumerate() {
        println!("  G5 axis {}: z_1 = ({:+.6}, {:+.6}), z_2 = ({:+.6}, {:+.6}), z_3 = ({:+.6}, {:+.6})", a + 1, z[0].0, z[0].1, z[1].0, z[1].1, z[2].0, z[2].1);
    }
    let base_t = dtable(&[5.0, 10.0], &[512, 1024], NO_DRIVE, th);
    let base = [base_t.f(0, &[0, 1]), base_t.f(1, &[0, 1])];
    let zall = zfit_places(&[5.0, 10.0], 0.05, [true; 3], &base, th);
    let mut shift = 0.0f64;
    for i in 0..4 {
        let t = dtable(&[5.0, 10.0], &[512, 1024], Drive { eps: 0.05, axes: [true; 3], swing: Some((4.0, i as f64 * PI / 2.0)) }, th);
        shift = shift.max((t.f(0, &[0, 1]) - base[0]).abs()).max((t.f(1, &[0, 1]) - base[1]).abs());
    }
    let _ = zall;
    g.add("G5 DIAL at the words", z_worst < 2e-6 && shift < 0.0007, format!("largest |z - DIAL-2's z| {:.3e} (bar 2e-6); the same drive on all three axes moves F(5), F(10) by at most {:.6} (bar 0.0007)", z_worst, shift));

    // ---- G3: RENT-CUT-1 as a row
    let r3 = rent_run(ctx.half, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    let shares_got: Vec<String> = [1usize, 10, 50, 100, 200].iter().map(|t| format!("{:.4}", r3.share(*t))).collect();
    let shares_want = ["0.9213", "0.7056", "0.4296", "0.2082", "0.0507"];
    let fall = [r3.fall_to(0.5), r3.fall_to(0.1), r3.fall_to(0.01)];
    let rate_s = format!("{:.3e}", r3.rate(4000, 5000));
    let g3 = (r3.rho_ss - 0.113704892949).abs() < 1e-12
        && (r3.rent_frac() * 100.0 - 7.873).abs() < 0.001
        && r3.h1 < 1e-12 && r3.h2 < 1e-12 && r3.h3 < 1e-10 && r3.h4 < 1e-12
        && shares_got == shares_want
        && fall == [Some(41), Some(153), Some(340)]
        && rate_s == "3.567e-3";
    g.add("G3 RENT-CUT-1 as a row", g3, format!("rho_ss {:.12}; rent {:.3} %; H1..H4 {:.1e} {:.1e} {:.1e} {:.1e}; shares {:?}; half/tenth/hundredth {:?}; last rate {}", r3.rho_ss, r3.rent_frac() * 100.0, r3.h1, r3.h2, r3.h3, r3.h4, shares_got, fall, rate_s));

    // ---- spinor gates
    let (w9, e15) = g9(ctx.l, false, th);
    g.add("G9 the place rotation (D7)", w9 < 1e-12 && e15 < 1e-12, format!("{} modes x 15 places (and four real places): largest |omega_p - omega_0| {:.3e}; place 15 vs place 0: {:.3e} (bar 1e-12)", ctx.l.pow(3), w9, e15));
    if ctx.staked {
        let (cf, cb) = (census_counts(&period_labels(false, 32)), census_counts(&period_labels(true, 32)));
        let axes = read_axes();
        let mut la_ok = true;
        let want_p_la: [[(usize, usize); 4]; 3] = [[(4, 16), (8, 32), (16, 64), (32, 128)], [(4, 144), (8, 32), (16, 64), (32, 128)], [(4, 128), (8, 32), (16, 64), (32, 128)]];
        let want_f_la: [[(usize, usize); 4]; 3] = [[(4, 8), (8, 16), (16, 32), (32, 64)], [(4, 128), (8, 16), (16, 32), (32, 64)], [(4, 2048), (8, 16), (16, 32), (32, 64)]];
        for a in 0..3 {
            la_ok &= left_alone(true, 32, axes[a].1).into_iter().collect::<Vec<_>>() == want_p_la[a].to_vec();
            la_ok &= left_alone(false, 32, axes[a].1).into_iter().collect::<Vec<_>>() == want_f_la[a].to_vec();
        }
        la_ok &= left_alone(true, 32, axes[3].1).is_empty() && left_alone(false, 32, axes[3].1).is_empty();
        let rest = at_rest(32);
        let ok = cf.iter().map(|x| x.1).collect::<Vec<_>>() == want_f && cb.iter().map(|x| x.1).collect::<Vec<_>>() == want_p && la_ok && rest == (368, 0);
        g.add("G4 the returns (MASS-PERIOD-1, place 0)", ok, format!("frame {}; beat P {}; left-alone counts equal the record: {}; modes at rest {:?} (368, 0)", counts_str(&cf), counts_str(&cb), la_ok, rest));
    } else {
        println!("G4 the returns: lattice {} is not the staked 32; the record's counts are not compared", ctx.l);
    }

    // ---- D1, D3 spectra, D4
    for (nm, lat) in [("half-offset", ctx.half), ("full", ctx.full)] {
        let r = d1_scan(lat, None, th);
        g.add(&format!("D1 one spectrum for every place ({})", nm), r.max_diff < 1e-12, format!("largest difference of sorted eigenvalue moduli over {} modes and p = 0..15: {:.3e} (bar 1e-12)", r.modes, r.max_diff));
        if lat.half() {
            g.add("D3 half-offset: largest modulus", r.max_mod <= 0.998, format!("{:.9} (bar 0.998; record slowest exp(-3.567e-3) = 0.99644)", r.max_mod));
        } else {
            g.add("D3 full: nothing is free but the origin", r.max_mod_nonorigin <= 1.0 - 1e-8 && (r.origin_mod - 1.0).abs() < 1e-14, format!("largest modulus off the origin {:.12} (gap {:.3e}, bar gap >= 1e-8); the origin's {:.15} (bar 1 to 1e-14)", r.max_mod_nonorigin, 1.0 - r.max_mod_nonorigin, r.origin_mod));
        }
    }
    {
        let mut w = Held::new(ctx.half, DELTA, HREAD, Reads::One(Place(0.0)), None);
        for _ in 0..4000 {
            w.beat(Pump::Linear(A_PUMP));
        }
        let mom = w.pump_momentum(&w.before_dot.clone());
        g.add("D4 zero momentum exchange (symmetric pump)", mom.iter().all(|x| x.abs() < 1e-13), format!("|pump_momentum| per component {:.3e} {:.3e} {:.3e} (bar 1e-13)", mom[0].abs(), mom[1].abs(), mom[2].abs()));
    }

    // ---- the flavour rows (all of them: D2 and H1..H4 are checked on every row)
    let reals = real_places();
    let mut rows: Vec<(String, Reads)> = Vec::new();
    for p in 0..=15 {
        rows.push((format!("p = {}", p), Reads::One(Place(p as f64))));
    }
    for p in &reals {
        rows.push((format!("p = {:.4}", p), Reads::One(Place(*p))));
    }
    for m in COMB_MS {
        rows.push((format!("comb m = {}", m), Reads::Many(Comb { m, phase: 0.0 })));
    }
    let (bits_h, bits_f) = (class_bits(ctx.half), class_bits(ctx.full));
    println!("  running {} flavour rows on the half-offset lattice and on the {}-mode lattice ({} threads)", rows.len(), ctx.full.n_modes(), th);
    let runs_half = run_rows(ctx, &rows, Pump::Linear(A_PUMP), ctx.half, &bits_h);
    let runs_full = run_rows(ctx, &rows, Pump::Linear(A_PUMP), ctx.full, &bits_f);
    let all = 18usize;
    for (nm, lat, runs) in [("half-offset", ctx.half, &runs_half), ("full", ctx.full, &runs_full)] {
        let (mut d2s, mut d2c, mut hb) = (0.0f64, 0.0f64, (0.0f64, 0.0f64, 0.0f64, 0.0f64));
        for (ri, row) in rows.iter().enumerate() {
            let r = &runs[ri][all];
            hb = (hb.0.max(r.h1), hb.1.max(r.h2), hb.2.max(r.h3), hb.3.max(r.h4));
            if ri <= 15 {
                let closed = rho_ss_closed(lat, Place(ri as f64), A_PUMP, None);
                d2s = d2s.max((r.rho_ss - closed).abs());
                let cc = rho_cut_closed(lat, Place(ri as f64), A_PUMP, None, 500);
                for t in 1..=500 {
                    d2c = d2c.max((r.cut[t] - cc[t]).abs());
                }
            }
            let _ = row;
        }
        let mut rate_ok = true;
        let mut rate_worst = 0.0f64;
        if lat.half() {
            let r0 = runs[0][all].rate(4000, 5000);
            for ri in 0..=15 {
                let d = (runs[ri][all].rate(4000, 5000) / r0 - 1.0).abs();
                rate_worst = rate_worst.max(d);
                rate_ok &= d < 1e-3;
            }
        }
        g.add(&format!("D2 closed form ({}), places 0..15", nm), d2s < 1e-12 && d2c < 1e-10 && rate_ok,
            format!("|run - closed| for rho_ss {:.3e} (bar 1e-12); for the cut curve t = 1..500 {:.3e} (bar 1e-10); last-rate ratio worst {}", d2s, d2c, if lat.half() { format!("{:.3e} (bar 1e-3)", rate_worst) } else { "n/a (the full lattice's origin gives rate 0)".to_string() }));
        g.add(&format!("D2b H1..H4 every place and comb ({})", nm), hb.0 < 1e-12 && hb.1 < 1e-12 && hb.2 < 1e-10 && hb.3 < 1e-12, format!("worst H1 {:.2e}, H2 {:.2e}, H3 {:.2e}, H4 {:.2e} over {} rows (bars 1e-12, 1e-12, 1e-10, 1e-12)", hb.0, hb.1, hb.2, hb.3, rows.len()));
    }
    // m = 1 is the single read (a gate of the code)
    {
        let spec = RunSpec { lat: ctx.half, reads: Reads::Many(Comb { m: 1, phase: 0.0 }), pump: Pump::Linear(A_PUMP), a_pred: A_PUMP, drift: 0.0, tilt: None, pump_early: false };
        let r1 = rent_run_groups(&spec, vec![1; ctx.half.n_modes()], 1).remove(0);
        let d = (r1.rho_ss - runs_half[0][all].rho_ss).abs();
        g.add("H gate: m = 1 equals the single read", d < 1e-12, format!("|rho_ss(m=1) - rho_ss(p=0)| = {:.3e}", d));
    }

    // ---- the spinor free table
    let reads = read_axes();
    let rd: Vec<[f64; 3]> = reads.iter().map(|r| r.1).collect();
    let places15: Vec<f64> = (0..15).map(|p| p as f64).collect();
    println!("  surveying the spinor lattice ({} modes, 15 places, 6 reads)", ctx.l.pow(3));
    let ft = survey_free(ctx.l, &rd, &places15, th);
    let sin_min = ft.min_sin();
    let nb_f = g10_beats(HREAD, sin_min);
    let n_beats = if nb_f.is_finite() && nb_f <= ctx.max_beats as f64 { nb_f as usize } else { 0 };
    let (free_p, dropped) = filter_persisting(&ft, HREAD, 4000, th);
    g.add("G10 (i) every free mode persists 4000 beats", dropped == 0, format!("free triples that lose more than 1e-9: {}", dropped));
    if n_beats == 0 {
        g.add("G10 (iii) run length", false, format!("sin(theta_min) = {:.3e} asks N = {:.3e} beats, above --max-beats {}", sin_min, nb_f, ctx.max_beats));
    } else {
        let pred_loss = n_beats as f64 * HREAD * sin_min * sin_min / 2.0;
        g.add("G10 (iii) run length N", n_beats >= 4000 && pred_loss >= 1e-6 * (1.0 - 1e-9), format!("sin(theta_min) = {:.4e}; N = {}; predicted loss at the nearest miss {:.3e} (> 1e-6, a factor 10^3 over 1e-9 where N is not the 4000 floor)", sin_min, n_beats, pred_loss));
        let jobs: Vec<(usize, usize)> = (0..6).flat_map(|r| (0..15).map(move |p| (r, p))).collect();
        let res = par_map(&jobs, th, |&(ri, pi)| {
            let (mut cnt, mut worst) = (0usize, 0.0f64);
            for idx in 0..ctx.l.pow(3) {
                let k = mode_k(idx, ctx.l);
                if let Some(s) = sin_theta(beat_from(k, pi as f64), rd[ri]) {
                    if s >= FREE_BAR {
                        let a = persists(k, pi as f64, rd[ri], HREAD, n_beats);
                        let b = predict_persists(k, pi as f64, rd[ri], HREAD, n_beats);
                        worst = worst.max((a - b).abs());
                        cnt += 1;
                    }
                }
            }
            (cnt, worst)
        });
        let cnt: usize = res.iter().map(|x| x.0).sum();
        let worst = res.iter().fold(0.0f64, |a, b| a.max(b.1));
        g.add("G10 (ii) not-free modes follow the 3x3 map", worst < 1e-10, format!("{} (mode, place, read) triples, N = {} beats: largest |persists - prediction| {:.3e} (bar 1e-10)", cnt, n_beats, worst));
    }
    // D8
    let mut d8_missing = 0usize;
    let mut d8_n = 0usize;
    for a in 0..3 {
        for ma in 0..ctx.l {
            for mb in [0usize, ctx.l / 2] {
                for mc in [0usize, ctx.l / 2] {
                    let mut m = [0usize; 3];
                    m[a] = ma;
                    m[(a + 1) % 3] = mb;
                    m[(a + 2) % 3] = mc;
                    let idx = (m[0] * ctx.l + m[1]) * ctx.l + m[2];
                    if phase(true, mode_k(idx, ctx.l)).0 < CONE_BAR {
                        continue;
                    }
                    for u in 0..15 {
                        d8_n += 1;
                        if ft.free[a][u].binary_search(&(idx as u32)).is_err() {
                            d8_missing += 1;
                        }
                    }
                }
            }
        }
    }
    g.add("D8 axis waves are free at every place", d8_missing == 0, format!("{} (mode, place) pairs checked, missing from the free set: {}", d8_n, d8_missing));
    let null_free: usize = (4..6).map(|r| (0..15).map(|u| ft.free[r][u].len()).sum::<usize>()).sum();
    g.add("null reads (1,2,3)/sqrt14, (1,2,2)/3: no free mode", null_free == 0, format!("free modes found on the true sets: {}", null_free));
    let beat_cls = period_labels(true, ctx.l);
    let frame_cls = period_labels(false, ctx.l);
    Data { cp, ch, rows, n_int: 16, n_real: reals.len(), runs_half, runs_full, ft, free_p, n_beats, sin_min, beat_cls, frame_cls }
}

// ------------------------------------------------------------------------------------------------------------------------------
// phase 2: the result rows
// ------------------------------------------------------------------------------------------------------------------------------

fn fmt_fall(x: Option<usize>) -> String {
    match x {
        Some(t) => t.to_string(),
        None => "-".to_string(),
    }
}

fn print_a_table(title: &str, rows: &[(String, Reads)], runs: &Vec<Vec<RentRun>>, g: usize, n_rows: usize) {
    println!("--- {} ({} modes)", title, runs[0][g].count);
    println!("  row            |   rho_ss    | /rho_ss(0) | rent % | half | tenth | hundredth | rate 1-10  | rate 4000-5000");
    let r0 = runs[0][g].rho_ss;
    for ri in 0..n_rows {
        let r = &runs[ri][g];
        println!("  {:<14} | {:.9} | {:.6}   | {:.4} | {:>4} | {:>5} | {:>9} | {:.4e} | {:.4e}", rows[ri].0, r.rho_ss, r.rho_ss / r0, r.rent_frac() * 100.0,
            fmt_fall(r.fall_to(0.5)), fmt_fall(r.fall_to(0.1)), fmt_fall(r.fall_to(0.01)), r.rate(1, 10), r.rate(4000, 5000));
    }
}

fn phase2(ctx: &Ctx, d: &Data) {
    let th = ctx.threads;
    let all = 18usize;
    let cp = &d.cp;
    let f3 = |p: f64| d.ch.f(pidx(cp, p), &[0, 1, 2]);
    let fa = |p: f64| d.ch.f(pidx(cp, p), &[0, 1]);

    // ---- column 1: charge
    println!("\n=== Table, column 1: charge Q = b - F(p), b = 0 (F(p) = D(p)/D(15); two-point = T 256,512; three-point = T 256,512,1024)");
    println!("  place |  F two-point | F three-point |  Q = -F (three-point)");
    for p in 0..=15 {
        println!("  {:>5} | {:.6}     | {:.6}      | {:+.6}", p, fa(p as f64), f3(p as f64), -f3(p as f64));
    }
    println!("  real places (single reads at 15 j/m):");
    for p in real_places() {
        println!("  {:>7.4} | {:.6}     | {:.6}      | {:+.6}", p, fa(p), f3(p), -f3(p));
    }
    println!("  (the sign map Q = b - F(p), F(p) = D(p)/D(15), b = 0 is the stake's assumption; read the other way, this column changes sign and nothing else.)");
    let c1 = (1..=14).map(|p| (f3(p as f64) + f3((15 - p) as f64) - 1.0).abs()).fold(0.0f64, f64::max);
    let c2 = (0..=14).map(|p| f3(p as f64) - f3((p + 1) as f64)).fold(f64::NEG_INFINITY, f64::max);
    println!("D9 shares at the ends: F(0) = {:.12}, F(15) = {:.12}; dF(5), dF(10) under the swinging drive are G5's z (green above)", f3(0.0), f3(15.0));
    println!("C1 the mirror: largest |F(p) + F(15-p) - 1| over p = 1..14 = {:.3e} (bar 1e-3): {}", c1, met(c1 < 1e-3));
    println!("C2 no backward step: largest F(p) - F(p+1) = {:.3e} (bar 1e-4): {}", c2, met(c2 <= 1e-4));

    // ---- column 5, C5
    println!("\n=== Table, column 5: the one-axis drive's reach; C5 the drive is linear off the words");
    println!("  (the stake gives no definition of `eps*`; the drive's response |z|(p) at eps = 0.05 is printed per place and axis, and C5's ratio |z|(0.05)/|z|(0.025))");
    let pl: Vec<f64> = (1..=14).map(|p| p as f64).collect();
    let bt = dtable(&pl, &[512, 1024], NO_DRIVE, th);
    let base: Vec<f64> = (0..14).map(|i| bt.f(i, &[0, 1])).collect();
    let mut c5_worst = 0.0f64;
    let mut c5_min = f64::INFINITY;
    for a in 0..3 {
        let z1 = zfit_places(&pl, 0.05, ax(a), &base, th);
        let z0 = zfit_places(&pl, 0.025, ax(a), &base, th);
        let mut line = String::new();
        for i in 0..14 {
            let r = zlen(z1[i]) / zlen(z0[i]);
            c5_worst = c5_worst.max((r - 2.0).abs());
            c5_min = c5_min.min(zlen(z1[i]));
            line.push_str(&format!(" {}:{:.6}", i + 1, zlen(z1[i])));
        }
        println!("  axis {}: |z|(p) at 0.05 for p = 1..14:{}", a + 1, line);
    }
    println!("C5 the drive is linear off the words: largest | |z|(0.05)/|z|(0.025) - 2 | = {:.3e} over p = 1..14 and three axes (bar 1e-3): {}", c5_worst, met(c5_worst < 1e-3));

    // ---- Result A
    println!("\n=== Result A (price): rho_ss(p)/rho_ss(0), the rent fraction and the decay rates per place");
    print_a_table("half-offset lattice, unmasked (RENT-CUT-1's carrier)", &d.rows, &d.runs_half, all, d.n_int);
    print_a_table("full lattice, unmasked", &d.rows, &d.runs_full, all, d.n_int);
    let ratios: Vec<f64> = (0..d.n_int).map(|p| d.runs_half[p][all].rho_ss / d.runs_half[0][all].rho_ss).collect();
    let spread = ratios.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - ratios.iter().cloned().fold(f64::INFINITY, f64::min);
    println!("  period classes of the full lattice (rho_ss(p)/rho_ss(0) within the class; frame label then beat P label; EMPTY = fewer than 8 modes)");
    for (lab, lo) in [("frame", 0usize), ("beat P", 9usize)] {
        let counts = group_counts(ctx.full);
        let mut head = format!("  {:<8}|", lab);
        for c in 0..9 {
            head.push_str(&format!(" {:>9}", class_name(CLASSES[c])));
        }
        println!("{}", head);
        for p in 0..d.n_int {
            let mut line = format!("  p = {:<4}|", p);
            for c in 0..9 {
                let g = lo + c;
                if counts[g] < 8 {
                    line.push_str(&format!(" {:>9}", "EMPTY"));
                } else {
                    line.push_str(&format!(" {:>9.6}", d.runs_full[p][g].rho_ss / d.runs_full[0][g].rho_ss));
                }
            }
            println!("{}", line);
        }
        let mut line = "  rent %  |".to_string();
        println!("  rent fraction (%) at p = 0, 5, 10, 15 per class:");
        for p in [0usize, 5, 10, 15] {
            line = format!("  p = {:<4}|", p);
            for c in 0..9 {
                let g = lo + c;
                if counts[g] < 8 {
                    line.push_str(&format!(" {:>9}", "EMPTY"));
                } else {
                    line.push_str(&format!(" {:>9.4}", d.runs_full[p][g].rent_frac() * 100.0));
                }
            }
            println!("{}", line);
        }
    }
    println!("  real places and combs, half-offset unmasked:");
    for ri in d.n_int..d.rows.len() {
        let r = &d.runs_half[ri][all];
        println!("  {:<14} | rho_ss {:.9} | /rho_ss(0) {:.6} | rent {:.4} % | half {} tenth {} hundredth {}", d.rows[ri].0, r.rho_ss, r.rho_ss / d.runs_half[0][all].rho_ss, r.rent_frac() * 100.0,
            fmt_fall(r.fall_to(0.5)), fmt_fall(r.fall_to(0.1)), fmt_fall(r.fall_to(0.01)));
    }
    println!("  column 4 (decays into): nothing at every place; the decay maps f to M^t f at the same read (a consequence of D1). Column 6 (momentum): zero by D4 (green above). Column 7 is later.");
    println!("RESULT A: max - min of rho_ss(p)/rho_ss(0) over the 16 places = {:.6e} (reporting bar 1e-2)", spread);
    if spread < 1e-2 {
        println!("BRANCH A-flat: one price everywhere, the words included.");
    } else {
        println!("BRANCH A-varies: the price differs by place (spread {:.4e}); C4 below is read for whether the words stand out.", spread);
    }

    // ---- C4
    let closed: Vec<f64> = (0..=15).map(|p| rho_ss_closed(ctx.half, Place(p as f64), A_PUMP, None)).collect();
    let runv: Vec<f64> = (0..=15).map(|p| d.runs_half[p][all].rho_ss).collect();
    let (sd_c, sd_r) = (second_diff(&closed), second_diff(&runv));
    let reprod = (0..14).map(|i| (sd_c[i] - sd_r[i]).abs() / d.runs_half[0][all].rho_ss).fold(0.0f64, f64::max);
    let mut order: Vec<usize> = (1..=14).collect();
    order.sort_by(|a, b| sd_c[b - 1].partial_cmp(&sd_c[a - 1]).unwrap());
    println!("\nC4 the rent and the words: D2(p) = |rho(p-1) - 2 rho(p) + rho(p+1)|, closed form (half-offset lattice):");
    println!("  p: {}", (1..=14).map(|p| format!("{:>10}", p)).collect::<Vec<_>>().join(""));
    println!("  D2: {}", sd_c.iter().map(|x| format!("{:>10.3e}", x)).collect::<Vec<_>>().join(""));
    println!("  order, largest first: {:?}", order);
    println!("  run reproduces the closed-form values to {:.3e} of rho_ss (bar 1e-12)", reprod);
    let rank = |p: usize| order.iter().position(|x| *x == p).unwrap() + 1;
    let mirror = (1..=4).map(|p| (sd_c[p - 1] - sd_c[15 - p - 1]).abs()).fold(0.0f64, f64::max);
    println!("  D2(5) is rank {}, D2(10) is rank {} of 14 (evidence: fifth and fourteenth); D2(p) vs D2(15-p), p = 1..4, largest difference {:.3e}", rank(5), rank(10), mirror);
    let c4 = !(rank(5) <= 3 && rank(10) <= 3) && reprod < 1e-12;
    println!("C4 D2(5) and D2(10) are not both among the three largest (and the run reproduces the closed form): {}", met(c4));

    // ---- Result H
    println!("\n=== Result H (m reads per beat), price: flavour combs at phase 0");
    let single = [0.0f64];
    let spec0 = spectrum(ctx.half, &single, th);
    let spec0f = spectrum(ctx.full, &single, th);
    let mut hsame = true;
    println!("  m  | lattice | largest eigenvalue modulus | max |spectrum - single read p=0| | rho_ss | /single read | rent %  | rent/single");
    for (mi, m) in COMB_MS.iter().enumerate() {
        let ri = d.n_int + d.n_real + mi;
        let pos = Reads::Many(Comb { m: *m, phase: 0.0 }).positions();
        for (nm, lat, runs, s0) in [("half", ctx.half, &d.runs_half, &spec0), ("full", ctx.full, &d.runs_full, &spec0f)] {
            let sp = spectrum(lat, &pos, th);
            let dmax = sp.iter().zip(s0.iter()).map(|(a, b)| (0..3).map(|i| (a[i] - b[i]).abs()).fold(0.0f64, f64::max)).fold(0.0f64, f64::max);
            let top = sp.iter().map(|a| a[2]).fold(0.0f64, f64::max);
            let r = &runs[ri][all];
            let r1 = &runs[0][all];
            let drho = (r.rho_ss - r1.rho_ss).abs();
            println!("  {:>2} | {:<4}    | {:.9}                | {:.3e}                     | {:.9} | {:.6}     | {:.4} | {:.6}", m, nm, top, dmax, r.rho_ss, r.rho_ss / r1.rho_ss, r.rent_frac() * 100.0, r.rent_frac() / r1.rent_frac());
            if lat.half() && (dmax >= 1e-9 || drho >= 1e-9) {
                hsame = false;
            }
        }
    }
    println!("  (m = 15 is a read before every sub-step; m = 1 equals the single read, checked as a gate above)");
    if hsame {
        println!("BRANCH H-same: for every m the spectrum and rho_ss equal the single-read row at p = 0 to 1e-9 (half-offset unmasked): harmonics add nothing.");
    } else {
        println!("BRANCH H-costlier: the table above gives, per m, the largest eigenvalue modulus, the rent fraction and the ratio to the single read.");
    }

    // ---- Result B
    println!("\n=== Result B (persisting forms at a place), spinor lattice {} per axis, beat P, free = beat axis parallel to the read to 1e-9", ctx.l);
    println!("  G10: sin(theta_min) = {:.4e}, N = {} beats, h = {}; modes on the cone (any state left alone, not counted): {}", d.sin_min, d.n_beats, HREAD, d.ft.cone);
    let reads = read_axes();
    let all15: Vec<usize> = (0..15).collect();
    let mut excl: Vec<Vec<Vec<u32>>> = Vec::new();
    for r in 0..6 {
        excl.push(exclusive_in(&d.free_p[r], &all15));
    }
    let mut flags: Vec<(bool, bool, usize)> = Vec::new();
    for r in 0..6 {
        let name = reads[r].0;
        let counts: Vec<usize> = (0..15).map(|u| d.free_p[r][u].len()).collect();
        let ecounts: Vec<usize> = (0..15).map(|u| excl[r][u].len()).collect();
        println!("--- read {}", name);
        println!("  |F(u)| u = 0..14: {:?}", counts);
        println!("  E(u)   u = 0..14: {:?}", ecounts);
        let nearest: Vec<String> = (0..15).map(|u| if d.ft.miss[r][u].is_finite() { format!("{:.2e}", d.ft.miss[r][u]) } else { "-".to_string() }).collect();
        println!("  nearest miss sin(theta) per place: {}", nearest.join(" "));
        let b_excl_places: Vec<usize> = (0..15).filter(|u| !WORDS.contains(u) && ecounts[*u] > 0).collect();
        let word_excl: Vec<(usize, usize)> = WORDS.iter().filter(|u| ecounts[**u] > 0).map(|u| (*u, ecounts[*u])).collect();
        let any_free = counts.iter().any(|c| *c > 0);
        let off_only = any_free && WORDS.iter().all(|u| counts[*u] == 0);
        let b_excl = !b_excl_places.is_empty();
        for u in &b_excl_places {
            let k0 = excl[r][*u].iter().map(|m| d.beat_cls[*m as usize]).collect::<Vec<_>>();
            let mut cls: Vec<(usize, usize)> = CLASSES.iter().map(|c| (*c, k0.iter().filter(|x| **x == *c).count())).filter(|x| x.1 > 0).collect();
            cls.sort();
            let per = excl[r][*u].iter().map(|m| persists(mode_k(*m as usize, ctx.l), *u as f64, reads[r].1, HREAD, d.n_beats)).fold(f64::INFINITY, f64::min);
            println!("    B-exclusive at place {}: count {}, beat period classes {}, nearest-miss sin(theta) {:.3e}, least overlap over N beats {:.12}", u, ecounts[*u], counts_str(&cls), d.ft.miss[r][*u], per);
        }
        println!("  B-exclusive (some non-word place u has E(u) > 0): {}", if b_excl { "FIRED" } else { "not fired" });
        println!("  word-exclusive counts (reported with the flags): {:?}", word_excl);
        println!("  B-off-word-only (free modes exist, none at 0, 5, 10): {}{}", if off_only { "FIRED" } else { "not fired" },
            if off_only { format!("; places and counts {:?}", (0..15).filter(|u| counts[*u] > 0).map(|u| (u, counts[u])).collect::<Vec<_>>()) } else { String::new() });
        let mut uni = std::collections::BTreeSet::new();
        for u in 0..15 {
            for m in &d.free_p[r][u] {
                uni.insert(*m);
            }
        }
        let by = |lab: &Vec<usize>| -> Vec<(usize, usize)> { CLASSES.iter().map(|c| (*c, uni.iter().filter(|m| lab[**m as usize] == *c).count())).filter(|x| x.1 > 0).collect() };
        println!("  distinct free modes {}: by beat P period {}; by frame period {}", uni.len(), counts_str(&by(&d.beat_cls)), counts_str(&by(&d.frame_cls)));
        flags.push((b_excl, off_only, uni.len()));
    }
    // B-structural
    let trip: Vec<usize> = (0..5).map(|j| triple_total(&[&d.free_p[0], &d.free_p[1], &d.free_p[2]], &[j, j + 5, j + 10])).collect();
    println!("--- B-structural (axis reads): T(U_0..U_4) = {:?}", trip);
    let bs = trip[0] < trip[3] && trip[3] < trip[2] && trip[2] < trip[1] && trip[1] == trip[4];
    println!("  B-structural T(U_0) < T(U_3) < T(U_2) < T(U_1) = T(U_4): {}{}", met(bs), if bs { String::new() } else { format!(" (the order found: {:?})", trip) });
    println!("--- Flags per read (independent):");
    println!("  read                    | B-exclusive | B-off-word-only | distinct free modes");
    for r in 0..6 {
        println!("  {:<23} | {:<11} | {:<15} | {}", reads[r].0, if flags[r].0 { "FIRED" } else { "not fired" }, if flags[r].1 { "FIRED" } else { "not fired" }, flags[r].2);
    }
    println!("  (it says nothing about any mode being one of the sixteen or being matter)");
    println!("BRANCH B: the table of flags above; B-exclusive fired for reads {:?}; B-off-word-only fired for reads {:?}", (0..6).filter(|r| flags[*r].0).map(|r| reads[r].0).collect::<Vec<_>>(), (0..6).filter(|r| flags[*r].1).map(|r| reads[r].0).collect::<Vec<_>>());

    // ---- predictions P1..P7
    println!("\n=== Staked predictions P1 to P7 (blind at this lattice)");
    let diag = 3usize;
    let cd: Vec<usize> = (0..15).map(|u| d.free_p[diag][u].len()).collect();
    let p1 = WORDS.iter().all(|u| cd[*u] == 0);
    println!("P1 diagonal read: no free mode at places 0, 5, 10: counts {:?}: {}", WORDS.iter().map(|u| cd[*u]).collect::<Vec<_>>(), met(p1));
    let want2 = [12usize, 20, 20, 12];
    let p2 = (0..3).all(|f| (0..4).all(|i| cd[5 * f + 1 + i] == want2[i]));
    println!("P2 diagonal read: free modes at all twelve off-word places with counts 12, 20, 20, 12 per frame: got {:?}: {}", (0..3).map(|f| (0..4).map(|i| cd[5 * f + 1 + i]).collect::<Vec<_>>()).collect::<Vec<_>>(), met(p2));
    let mut duni = std::collections::BTreeSet::new();
    for u in 0..15 {
        for m in &d.free_p[diag][u] {
            duni.insert(*m);
        }
    }
    let p3 = duni.iter().all(|m| d.beat_cls[*m as usize] == 3 || d.beat_cls[*m as usize] == 6) && !duni.is_empty();
    println!("P3 those modes are beat P modes of periods 3 and 6 only: classes {}: {}", counts_str(&CLASSES.iter().map(|c| (*c, duni.iter().filter(|m| d.beat_cls[**m as usize] == *c).count())).filter(|x| x.1 > 0).collect::<Vec<_>>()), met(p3));
    let e_d: Vec<usize> = (0..15).map(|u| excl[diag][u].len()).collect();
    let want4: Vec<usize> = (0..15).map(|u| match u % 5 { 2 => 8, 3 => 2, 4 => 2, _ => 0 }).collect();
    let p4 = e_d == want4 && flags[diag].0;
    println!("P4 exclusive counts E(u) = 8, 2, 2 at the second to fourth places of each frame, 0 elsewhere; B-exclusive fires: E = {:?}: {}", e_d, met(p4));
    let p5 = (0..3).all(|r| excl[r].iter().all(|e| e.is_empty())) && !(0..3).any(|r| flags[r].0);
    println!("P5 axis reads: E(u) = 0 at every place, B-exclusive does not fire: {} (free-set counts per place: e_1 {:?}; e_2 {:?}; e_3 {:?})", met(p5),
        (0..15).map(|u| d.free_p[0][u].len()).collect::<Vec<_>>(), (0..15).map(|u| d.free_p[1][u].len()).collect::<Vec<_>>(), (0..15).map(|u| d.free_p[2][u].len()).collect::<Vec<_>>());
    let p6 = (4..6).all(|r| (0..15).all(|u| d.free_p[r][u].is_empty()));
    println!("P6 null reads (1,2,3)/sqrt14 and (1,2,2)/3: no free mode at any place: {}", met(p6));
    // P7
    let sp = speed_ranges(true, ctx.l);
    let printed: [(usize, f64, f64, f64, f64); 2] = [(3, 0.324082, 0.511443, 0.175940, 0.433013), (6, 0.272666, 0.623391, 0.016510, 0.560841)];
    println!("P7 persistence and speed of every free mode of P2 ({} distinct modes):", duni.len());
    for (n, lo, hi, alo, ahi) in printed {
        if let Some(r) = sp.get(&n) {
            println!("   class period {}: recomputed |v| range {:.6}..{:.6} ({} modes), along one axis {:.6}..{:.6}; printed record {:.6}..{:.6}, along one axis {:.6}..{:.6}", n, r.lo, r.hi, r.count, r.axis_lo, r.axis_hi, lo, hi, alo, ahi);
        }
    }
    let (mut persist_ok, mut a_ok, mut b_ok, mut worst_a, mut worst_b) = (true, true, true, 0.0f64, 0.0f64);
    let mut checked = 0usize;
    for m in &duni {
        let k = mode_k(*m as usize, ctx.l);
        let cls = d.beat_cls[*m as usize];
        // persistence at the map's own prediction, at every place where it is free
        for u in 0..15 {
            if d.free_p[diag][u].binary_search(m).is_ok() {
                let a = persists(k, u as f64, reads[diag].1, HREAD, d.n_beats);
                let b = predict_persists(k, u as f64, reads[diag].1, HREAD, d.n_beats);
                persist_ok &= a > 1.0 - 1e-9 && (a - b).abs() < 1e-10;
            }
        }
        let v = group_velocity_beat(k);
        let s = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        checked += 1;
        match sp.get(&cls) {
            Some(r) => {
                let dev = (r.lo - s).max(s - r.hi).max(0.0);
                worst_a = worst_a.max(dev);
                a_ok &= dev <= 5e-9;
            }
            None => a_ok = false,
        }
        match printed.iter().find(|p| p.0 == cls) {
            Some(p) => {
                let dev = (p.1 - s).max(s - p.2).max(0.0);
                worst_b = worst_b.max(dev);
                b_ok &= dev <= 1e-6;
            }
            None => b_ok = false,
        }
    }
    let p7 = persist_ok && a_ok && b_ok && checked > 0;
    println!("   (G10) every free mode persists N = {} beats at the map's own prediction: {}", d.n_beats, persist_ok);
    println!("   (a) speed inside the recomputed class range, tolerance 5e-9: worst excess {:.3e}: {}", worst_a, a_ok);
    println!("   (b) speed inside the printed record's range, tolerance 1e-6: worst excess {:.3e}: {}", worst_b, b_ok);
    println!("P7: {}", met(p7));

    hs_rows(ctx, d);
}

fn hs_rows(ctx: &Ctx, d: &Data) {
    let th = ctx.threads;
    println!("\n=== Result Hs (m reads per beat), free forms: spinor combs m in 2..6, integer phases s = 0..14");
    let reads = read_axes();
    let rd4: Vec<[f64; 3]> = reads.iter().take(4).map(|r| r.1).collect();
    let mut combs: Vec<(usize, f64, Vec<f64>)> = Vec::new();
    for m in 2..=6usize {
        let spacing = 15.0 / m as f64;
        let mut seen: Vec<i64> = Vec::new();
        for s in 0..15usize {
            let rem = (s as f64).rem_euclid(spacing) / spacing;
            let key = (rem * 1e6).round() as i64 % 1_000_000;
            if !seen.contains(&key) {
                seen.push(key);
                combs.push((m, s as f64, comb_places(m, s as f64)));
            }
        }
    }
    let mut places: Vec<f64> = Vec::new();
    for c in &combs {
        for p in &c.2 {
            add_place(&mut places, *p);
        }
    }
    let ft = survey_free(ctx.l, &rd4, &places, th);
    let want_n = [15usize, 5, 15, 3, 5];
    for (i, m) in (2..=6usize).enumerate() {
        let n = combs.iter().filter(|c| c.0 == m).count();
        println!("  m = {}: {} distinct combs (staked {}): {}", m, n, want_n[i], if n == want_n[i] { "agrees" } else { "DIFFERS" });
    }
    let mut cvals: Vec<(usize, f64, usize, usize, Vec<u32>)> = Vec::new();
    for (m, s, pl) in &combs {
        let idxs: Vec<usize> = pl.iter().map(|p| ft.place_index(*p).unwrap()).collect();
        let mut cax = 0usize;
        let mut modes_ax: Vec<u32> = Vec::new();
        let mut cdiag = 0usize;
        for r in 0..4 {
            let mut inter = ft.free[r][idxs[0]].clone();
            for ix in &idxs[1..] {
                inter = intersect_sorted(&inter, &ft.free[r][*ix]);
            }
            // G10: the mode persists at every place of the comb
            let keep: Vec<u32> = inter.into_iter().filter(|mm| {
                let k = mode_k(*mm as usize, ctx.l);
                pl.iter().all(|p| persists(k, *p, rd4[r], HREAD, 4000) > 1.0 - 1e-9)
            }).collect();
            if r < 3 {
                cax += keep.len();
                modes_ax.extend(keep);
            } else {
                cdiag = keep.len();
            }
        }
        cvals.push((*m, *s, cax, cdiag, modes_ax));
    }
    println!("  C(m, s): modes free along a common axis (e_1, e_2 or e_3) at every place of the comb (and passing G10); the diagonal's C in brackets");
    for m in 2..=6usize {
        let line: Vec<String> = cvals.iter().filter(|c| c.0 == m).map(|c| format!("s={}: {} [{}]", c.1, c.2, c.3)).collect();
        println!("  m = {}: {}", m, line.join("; "));
    }
    // by period class, for the combs the frame aligns
    for (m, s) in [(3usize, 0.0f64), (6, 0.0)] {
        if let Some(c) = cvals.iter().find(|c| c.0 == m && c.1 == s) {
            let cls: Vec<(usize, usize)> = CLASSES.iter().map(|k| (*k, c.4.iter().filter(|x| d.beat_cls[**x as usize] == *k).count())).filter(|x| x.1 > 0).collect();
            println!("  by beat P period, m = {}, s = {}: {}", m, s, counts_str(&cls));
        }
    }
    let c3: Vec<&(usize, f64, usize, usize, Vec<u32>)> = cvals.iter().filter(|c| c.0 == 3).collect();
    let aligned = c3.iter().find(|c| c.1 == 0.0).map(|c| c.2).unwrap_or(0);
    let others_max = c3.iter().filter(|c| c.1 != 0.0).map(|c| c.2).max().unwrap_or(0);
    let hs = aligned > others_max;
    println!("  C(3, s = 0 mod 5) = {}, largest of the other four combs = {}", aligned, others_max);
    if hs {
        println!("BRANCH Hs-aligned: for m = 3 the comb at s = 0 mod 5 has the strictly largest C of the five distinct combs.");
    } else {
        println!("BRANCH Hs-not-aligned: the values above are reported.");
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// plants: each its own run, after the census and gates and the result run; each is expected to move only its named gate or flag
// ------------------------------------------------------------------------------------------------------------------------------

fn verdict(name: &str, what: &str, moved: bool) {
    println!("PLANT ({}): {} {} -> {}", name, what, if moved { "MOVED" } else { "did NOT move" }, if moved { "convicted" } else { "NOT convicted (B0 for the campaign)" });
}

/// Held run of 4000 pumped beats; returns the final `rho` and the held world.
fn held_run(lat: Lattice, place: f64, pump: Pump, early: bool, tilt: Option<(usize, f64)>) -> Held {
    let bits = vec![1u32; lat.n_modes()];
    let mut w = Held::with_groups(lat, DELTA, HREAD, Reads::One(Place(place)), bits, 1, tilt);
    w.pump_early = early;
    for _ in 0..4000 {
        w.beat(pump);
    }
    w
}

/// The reads' free sets with synthetic modes injected, evaluated as Result B reads them.
fn flag_report(free: &Vec<Vec<u32>>, label: &str) -> (bool, bool) {
    let all15: Vec<usize> = (0..15).collect();
    let e = exclusive_in(free, &all15);
    let counts: Vec<usize> = (0..15).map(|u| free[u].len()).collect();
    let ecounts: Vec<usize> = e.iter().map(|x| x.len()).collect();
    let b_excl = (0..15).any(|u| !WORDS.contains(&u) && ecounts[u] > 0);
    let off_only = counts.iter().any(|c| *c > 0) && WORDS.iter().all(|u| counts[*u] == 0);
    let word_excl: Vec<(usize, usize)> = WORDS.iter().filter(|u| ecounts[**u] > 0).map(|u| (*u, ecounts[*u])).collect();
    println!("  {}: |F(u)| {:?}; E(u) {:?}; B-exclusive {}; B-off-word-only {}; word-exclusive counts {:?}", label, counts, ecounts, if b_excl { "FIRED" } else { "not fired" }, if off_only { "FIRED" } else { "not fired" }, word_excl);
    (b_excl, off_only)
}

fn run_plant(ctx: &Ctx, name: &str) {
    let th = ctx.threads;
    println!("=== plant ({}) at lattice {}: run on its own, the null-read gate disabled where the plant edits a free set", name, ctx.l);
    match name {
        "i" => {
            let t = dtable(&[5.0, 6.0, 10.0, 11.0], &[256, 512], NO_DRIVE, th);
            let (f5, f6, f10, f11) = (t.f(0, &[0, 1]), t.f(1, &[0, 1]), t.f(2, &[0, 1]), t.f(3, &[0, 1]));
            println!("  true F(5) = {:.6}, F(10) = {:.6}; the read placed before sub-step p + 1 gives F(6) = {:.6} for p = 5 and F(11) = {:.6} for p = 10", f5, f10, f6, f11);
            println!("  G1 bar: |F - 0.333129| < 2e-6 and |F - 0.666519| < 2e-6: plant values off by {:.4} and {:.4}", (f6 - 0.333129).abs(), (f11 - 0.666519).abs());
            verdict("i", "G1", (f6 - 0.333129).abs() >= 2e-6 && (f11 - 0.666519).abs() >= 2e-6);
        }
        "ii" => {
            let r = d1_scan(ctx.half, Some((2, 0.3)), th);
            let closed = rho_ss_closed(ctx.half, Place(5.0), A_PUMP, None);
            let w = held_run(ctx.half, 5.0, Pump::Linear(A_PUMP), false, Some((2, 0.3)));
            println!("  one turn (sub-step 3 of the beat, the first frame's middle step) about an axis tilted 0.3 rad: D1 largest difference {:.3e} (bar 1e-12); D2 |run - closed| at p = 5: {:.3e} (bar 1e-12)", r.max_diff, (w.rho() - closed).abs());
            verdict("ii", "D1", r.max_diff >= 1e-12);
            verdict("ii", "D2", (w.rho() - closed).abs() >= 1e-12);
        }
        "iii" => {
            let closed = rho_ss_closed(ctx.half, Place(5.0), A_PUMP, None);
            let w = held_run(ctx.half, 5.0, Pump::Linear(A_PUMP), true, None);
            println!("  pump right after the read: D2 |run - closed| at p = 5: {:.3e} (bar 1e-12)", (w.rho() - closed).abs());
            verdict("iii", "D2", (w.rho() - closed).abs() >= 1e-12);
        }
        "iv" => {
            let ws = held_run(ctx.half, 0.0, Pump::Skew(A_PUMP), false, None);
            let wl = held_run(ctx.half, 0.0, Pump::Linear(A_PUMP), false, None);
            let ps = ws.pump_momentum(&ws.before_dot.clone());
            let pl = wl.pump_momentum(&wl.before_dot.clone());
            let ms = ps.iter().fold(0.0f64, |a, b| a.max(b.abs()));
            let ml = pl.iter().fold(0.0f64, |a, b| a.max(b.abs()));
            println!("  pump on k_1 > 0 only: |momentum| {:.3e} (plant, must exceed 1e-3); symmetric pump {:.3e} (positive control, must be below 1e-13)", ms, ml);
            verdict("iv", "D4 (positive control)", ms > 1e-3 && ml < 1e-13);
        }
        "v" => {
            let marked = [5usize, 10];
            static MARKED: [usize; 2] = [5, 10];
            let _ = marked;
            let plain: Vec<f64> = (0..=15).map(|p| held_run(ctx.half, p as f64, Pump::Linear(A_PUMP), false, None).rho()).collect();
            let plant: Vec<f64> = (0..=15).map(|p| held_run(ctx.half, p as f64, Pump::Marked(A_PUMP, &MARKED), false, None).rho()).collect();
            let (sd0, sd1) = (second_diff(&plain), second_diff(&plant));
            let mut order: Vec<usize> = (1..=14).collect();
            order.sort_by(|a, b| sd1[b - 1].partial_cmp(&sd1[a - 1]).unwrap());
            println!("  rho_ss(5): {:.6} -> {:.6} ({:+.1} %), rho_ss(10): {:.6} -> {:.6} ({:+.1} %)", plain[5], plant[5], (plant[5] / plain[5] - 1.0) * 100.0, plain[10], plant[10], (plant[10] / plain[10] - 1.0) * 100.0);
            println!("  plain D2 order {:?}", { let mut o: Vec<usize> = (1..=14).collect(); o.sort_by(|a, b| sd0[b - 1].partial_cmp(&sd0[a - 1]).unwrap()); o });
            println!("  plant D2 order {:?}; D2(5) = {:.3e}, D2(10) = {:.3e}", order, sd1[4], sd1[9]);
            let top3_both = order[..3].contains(&5) && order[..3].contains(&10);
            println!("  C4's statement (D2(5), D2(10) not both among the three largest) now reads {}", !top3_both);
            verdict("v", "C4", top3_both && order[..2].contains(&5) && order[..2].contains(&10));
        }
        "vi" => {
            let (w, _) = g9(ctx.l, true, th);
            println!("  the cut product (first p sub-steps, not rotated): largest |omega_p - omega_0| {:.3e} (bar 1e-12)", w);
            verdict("vi", "G9", w >= 1e-12);
        }
        "vii" => {
            let (cf, cb) = (census_counts(&period_labels(false, 15)), census_counts(&period_labels(true, 15)));
            println!("  15 modes per axis (the record's own plant; 30 half-cells read as 15 cells): frame {}; beat P {}", counts_str(&cf), counts_str(&cb));
            // read off the labels themselves, as MASS-PERIOD-1's plant (i) does: `census_counts` keeps only the eight
            // classes of the table, so periods 5 and 15 never show in it (fix made after the staked run; the read is untouched)
            let lab = period_labels(false, 15);
            let appears = lab.iter().any(|x| *x == 5) && lab.iter().any(|x| *x == 15);
            println!("  frame labels at 15 modes per axis: period 5: {}, period 15: {}", lab.iter().filter(|x| **x == 5).count(), lab.iter().filter(|x| **x == 15).count());
            println!("  periods 5 and 15 appear: {}; G4's table (frame 4, 4, 48, 5768, ...) cannot hold at 15 modes per axis", appears);
            verdict("vii", "G4", appears);
        }
        "viii" => {
            println!("  plant (viii) lives in holon-baryo: `cargo run --release -p holon-baryo --example held_ticks1 -- plant viii`");
        }
        "ix" => {
            let (worst, fits) = g5_fit(th, &|_| [true; 3]);
            println!("  a drive on all three axes alike, fitted against DIAL-2's z for axes 1, 2, 3: largest difference {:.3e} (bar 2e-6); fit z_1, z_2, z_3 of the first axis slot: {:?}", worst, fits[0]);
            verdict("ix", "G5", worst >= 2e-6);
        }
        "x" => {
            let ints: Vec<f64> = (0..=15).map(|i| i as f64).collect();
            let mut cp = ints.clone();
            for i in 0..=14 {
                for f in [0.25, 0.5, 0.75] {
                    add_place(&mut cp, i as f64 + f);
                }
            }
            let t = dtable(&cp, &[256, 512, 1024], NO_DRIVE, th);
            let f3 = |p: f64| t.f(pidx(&cp, p), &[0, 1, 2]);
            let bar = |i: usize| 10.0 * (t.f(i, &[0, 1]) - t.f(i, &[0, 1, 2])).abs().max((t.f(i + 1, &[0, 1]) - t.f(i + 1, &[0, 1, 2])).abs());
            let mut red_cells = 0usize;
            let mut cells = 0usize;
            let mut at_half = 0.0f64;
            for i in 0..=14usize {
                for f in [0.25, 0.5, 0.75] {
                    let lin = f3(i as f64) + f * (f3((i + 1) as f64) - f3(i as f64));
                    let dev = (f3(i as f64) - lin).abs(); // the place rounded down: F(i) stands in for F(i + f)
                    cells += 1;
                    if dev > bar(i) {
                        red_cells += 1;
                    }
                    if f == 0.5 {
                        at_half = at_half.max(dev);
                    }
                }
            }
            println!("  real place rounded down: {} of {} cells outside G6(b)'s bar; largest deviation at f = 0.5 is {:.4e}", red_cells, cells, at_half);
            verdict("x", "G6(b)", red_cells > 0);
        }
        "xi" => {
            let n = 4000usize;
            let nrm = unit3([1.0, 1.0, 1.0]);
            let (mut checked, mut moved, mut worst) = (0usize, 0usize, 0.0f64);
            for idx in 0..ctx.l.pow(3).min(4000) {
                let k = mode_k(idx, ctx.l);
                if let Some(s) = sin_theta(beat_from(k, 7.0), nrm) {
                    if s >= FREE_BAR {
                        let a = persists_skipped(k, 7.0, nrm, HREAD, n);
                        let b = predict_persists(k, 7.0, nrm, HREAD, n);
                        checked += 1;
                        worst = worst.max((a - b).abs());
                        if (a - b).abs() > 1e-10 {
                            moved += 1;
                        }
                    }
                }
            }
            println!("  persists skipped (geometry alone): {} not-free modes checked at place 7 of the diagonal read, {} disagree with the map's prediction by more than 1e-10 (largest {:.3e})", checked, moved, worst);
            verdict("xi", "G10 (ii)", moved > 0);
        }
        "xii" | "xiii" | "xiv" | "xiv-word" => {
            let reads = read_axes();
            let places15: Vec<f64> = (0..15).map(|p| p as f64).collect();
            let nm = ctx.l.pow(3) as u32;
            if name == "xii" {
                let rd: Vec<[f64; 3]> = reads.iter().take(3).map(|r| r.1).collect();
                let ft = survey_free(ctx.l, &rd, &places15, th);
                let base: Vec<usize> = (0..5).map(|j| triple_total(&[&ft.free[0], &ft.free[1], &ft.free[2]], &[j, j + 5, j + 10])).collect();
                let mut inj = ft.free.clone();
                let mut next = nm + 1;
                for r in 0..3 {
                    for w in WORDS {
                        for _ in 0..20 {
                            inj[r][w].push(next);
                            next += 1;
                        }
                    }
                }
                let after: Vec<usize> = (0..5).map(|j| triple_total(&[&inj[0], &inj[1], &inj[2]], &[j, j + 5, j + 10])).collect();
                let order = |t: &Vec<usize>| t[0] < t[3] && t[3] < t[2] && t[2] < t[1] && t[1] == t[4];
                println!("  T(U_0..U_4): baseline {:?} (B-structural {}); with 20 synthetic exclusive modes at each word in each axis read {:?} (B-structural {})", base, order(&base), after, order(&after));
                verdict("xii", "B-structural", !order(&after));
                return;
            }
            let rd = vec![reads[4].1];
            let ft = survey_free(ctx.l, &rd, &places15, th);
            let base = ft.free[0].clone();
            println!("  null read (1,2,3)/sqrt14, true sets: free modes {} (the null-read gate reads green on the true sets)", base.iter().map(|x| x.len()).sum::<usize>());
            let (b0, o0) = flag_report(&base, "baseline");
            let mut next = nm + 1;
            if name == "xiii" {
                let mut inj = base.clone();
                inj[7].push(next);
                let (b, o) = flag_report(&inj, "one synthetic free mode at place 7 only");
                let e7 = exclusive_in(&inj, &(0..15).collect::<Vec<_>>())[7].len();
                println!("  the null-read gate now reads RED by design ({} free mode on a null read)", 1);
                verdict("xiii", "B-exclusive (place 7, count 1; baseline unfired)", b && !b0 && e7 == 1 && !o0 && o);
            } else {
                let mut inj = base.clone();
                for u in [2usize, 7] {
                    for _ in 0..5 {
                        inj[u].push(next);
                        next += 1;
                    }
                }
                let (b, o) = flag_report(&inj, "five distinct synthetic modes at each of places 2 and 7");
                let e = exclusive_in(&inj, &(0..15).collect::<Vec<_>>());
                println!("  the null-read gate reads RED by design (ten free modes on a null read)");
                verdict("xiv", "B-off-word-only (places 2, 7, counts 5, 5), B-exclusive E = 5, 5", o && !o0 && b && e[2].len() == 5 && e[7].len() == 5);
                let mut inj2 = inj.clone();
                inj2[5].push(next);
                let (_b2, o2) = flag_report(&inj2, "the same plus one more synthetic mode at place 5");
                let e2 = exclusive_in(&inj2, &(0..15).collect::<Vec<_>>());
                println!("  word-exclusive count at place 5: {}", e2[5].len());
                verdict("xiv", "B-off-word-only reads false with a word-exclusive count of 1 at place 5", !o2 && e2[5].len() == 1);
            }
        }
        other => {
            println!("unknown plant {}", other);
        }
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let (mut l, mut threads, mut max_beats) = (32usize, 4usize, 2_000_000usize);
    let mut plant: Option<String> = None;
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--threads" => {
                i += 1;
                threads = args[i].parse().expect("--threads N");
            }
            "--max-beats" => {
                i += 1;
                max_beats = args[i].parse().expect("--max-beats M");
            }
            "plant" => {
                i += 1;
                plant = Some(args[i].clone());
            }
            s => {
                l = s.parse().expect("the lattice size, an integer");
            }
        }
        i += 1;
    }
    let ctx = Ctx { l, threads, staked: l == 32, max_beats, half: Lattice::HalfOffset16, full: if l == 32 { Lattice::Full32 } else { Lattice::Small { l, half: false } } };
    println!("HELD-READS-1 instrument: spinor lattice {} per axis{}; flavour half-offset 16 and full {}; threads {}", l, if ctx.staked { " (the staked lattice)" } else { " (NOT the staked lattice: record comparisons are skipped)" }, ctx.full.l(), threads);
    if let Some(p) = plant {
        if p == "all" {
            for nm in ["i", "ii", "iii", "iv", "v", "vi", "vii", "ix", "x", "xi", "xii", "xiii", "xiv"] {
                run_plant(&ctx, nm);
            }
        } else {
            run_plant(&ctx, &p);
        }
        println!("seconds: {:.1}", t0.elapsed().as_secs_f64());
        return;
    }
    let mut g = Gates { list: Vec::new() };
    let d = phase1(&ctx, &mut g);
    let red: Vec<&String> = g.list.iter().filter(|x| !x.1).map(|x| &x.0).collect();
    if !g.all_green() {
        println!("\nBRANCH B0: instrument fault, nothing is read. Red: {:?}", red);
        println!("seconds: {:.1}", t0.elapsed().as_secs_f64());
        return;
    }
    println!("\nAll {} gates and derived checks are green (the tick gates G2, G8 are held_ticks1's). Reading the rows.", g.list.len());
    phase2(&ctx, &d);
    println!("\nseconds: {:.1}", t0.elapsed().as_secs_f64());
}

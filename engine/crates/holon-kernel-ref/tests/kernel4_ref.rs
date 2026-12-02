//! Gate A0 and the referee halves of A2 to A7 for S4 (`engine/kernel/SPEC_S4.md`, `SCAFFOLD.md` section 14).
//!
//! A0: `Mirror::host()` (the exponential is `f64::exp`) equals `Sim` by bits at every frame boundary of
//! ACUITY-B's two runs, for both curves; `Sim::dt() = dt4`; the 10-bohr record's integers and printed floats.
//! A2: `exp_k` within 1 ulp of `f64::exp` over the sweep and at every argument `acuity4` passes it.
//! Run these with `--release`: every case runs ACUITY-B's 64 frames of 64 substeps on 2016 pairs several times.

use holon_kernel_ref::atom4::*;
use holon_kernel_ref::nucleus3;
use holon_render::acuity::AcuityFrame;
use holon_render::sim::{Sim, M_H};
use std::cell::Cell;

/// A `Sim` is large and a test thread's stack is small.
fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn bits_eq(a: f64, b: f64, what: &str) {
    assert_eq!(a.to_bits(), b.to_bits(), "{what}: {a:e} against {b:e}");
}

fn ledger_rows(b: &[u8]) -> Vec<(i64, i32, i32, f64, f64)> {
    b.chunks(32)
        .map(|r| {
            (
                i64::from_le_bytes(r[0..8].try_into().unwrap()),
                i32::from_le_bytes(r[8..12].try_into().unwrap()),
                i32::from_le_bytes(r[12..16].try_into().unwrap()),
                f64::from_le_bytes(r[16..24].try_into().unwrap()),
                f64::from_le_bytes(r[24..32].try_into().unwrap()),
            )
        })
        .collect()
}

// ------------------------------------------------------------------ A2: the tables

#[test]
fn a2_table_length_flags_and_knots() {
    assert_eq!(table_bytes().len(), CURVE_BYTES + EXP_BYTES);
    assert_eq!(table_bytes().len(), 18496);
    let curve = curve4_bytes();
    assert_eq!(curve.len(), 16384);
    let i32at = |o: usize| i32::from_le_bytes(curve[o..o + 4].try_into().unwrap());
    let f64at = |o: usize| f64::from_le_bytes(curve[o..o + 8].try_into().unwrap());
    // K, the flags (DECLARED in slot 0 only), the pair served, the mass
    assert_eq!(i32at(0), 107);
    assert_eq!(i32at(CURVE_SLOT), 192);
    assert_eq!(i32at(4), 1, "slot 0 carries the DECLARED bit");
    assert_eq!(i32at(CURVE_SLOT + 4), 0, "slot 1 does not");
    for s in 0..2 {
        let o = s * CURVE_SLOT;
        assert_eq!((i32at(o + 32), i32at(o + 36)), (1, 1));
        bits_eq(f64at(o + 24), M_H, "m");
        // every other byte is zero: the header words are bytes 0..40, then the three knot arrays
        let k = i32at(o) as usize;
        let named = |b: usize| {
            b < 40
                || (128..128 + 8 * k).contains(&b)
                || (2176..2176 + 8 * k).contains(&b)
                || (4224..4224 + 8 * k).contains(&b)
        };
        for b in 0..CURVE_SLOT {
            if !named(b) {
                assert_eq!(curve[o + b], 0, "slot {s} byte {b} must be zero");
            }
        }
    }
    // every knot, r_e and d_e equal PotentialTable's by bits
    big(|| {
        for c in 0..2 {
            let sim = curve_sim(c);
            let t = sim.table();
            let curve = curve4_bytes();
            let o = c * CURVE_SLOT;
            let f64at = |p: usize| f64::from_le_bytes(curve[o + p..o + p + 8].try_into().unwrap());
            assert_eq!(t.knots(), i32::from_le_bytes(curve[o..o + 4].try_into().unwrap()) as usize);
            bits_eq(f64at(8), t.r_e, "r_e");
            bits_eq(f64at(16), t.d_e, "d_e");
            for i in 0..t.knots() {
                bits_eq(f64at(128 + 8 * i), t.knot_r(i), "r[k]");
                bits_eq(f64at(2176 + 8 * i), t.knot_u(i), "e[k]");
                bits_eq(f64at(4224 + 8 * i), t.knot_d(i), "d[k]");
            }
        }
    });
}

#[test]
fn a2_exp4_assertions() {
    let b = exp4_bytes();
    assert_eq!(b.len(), 2112);
    let rows = exp_rows();
    assert_eq!(rows.len(), 128);
    assert_eq!(rows[0].0.to_bits(), 1.0f64.to_bits());
    assert_eq!(rows[0].1.to_bits(), 0.0f64.to_bits());
    let half_ulp = 0.5 * 2.0f64.powi(-52);
    let mut differ = 0;
    for (j, &(t, tlo)) in rows.iter().enumerate() {
        assert!((1.0..2.0).contains(&t), "T_{j} = {t}");
        assert!(tlo.abs() < half_ulp * (1.0 - 2.0f64.powi(-40)), "Tlo_{j} = {tlo:e} is not below half an ulp of T_{j}");
        // the bytes are the rows
        assert_eq!(f64::from_le_bytes(b[64 + 16 * j..72 + 16 * j].try_into().unwrap()).to_bits(), t.to_bits());
        assert_eq!(f64::from_le_bytes(b[72 + 16 * j..80 + 16 * j].try_into().unwrap()).to_bits(), tlo.to_bits());
        if t.to_bits() != (j as f64 / 128.0).exp2().to_bits() {
            differ += 1;
            println!("EXP4: T_{j} = {t:e} differs from the host's exp2({j}/128) = {:e}", (j as f64 / 128.0).exp2());
        }
    }
    println!("EXP4: {differ} of 128 T_j differ from the host's exp2(j/128)");
    // the constants
    let f = |o: usize| f64::from_le_bytes(b[o..o + 8].try_into().unwrap());
    assert_eq!(f(0).to_bits(), 0x4067_1547_652b_82fe);
    assert_eq!(f(8).to_bits(), 0x3f76_2e42_fefa_0000);
    assert_eq!(f(16).to_bits(), 0x3d0c_f79a_bc9e_3b3a);
    assert_eq!(f(24), 0.5);
    assert_eq!(f(32).to_bits(), (1.0f64 / 6.0).to_bits());
    assert_eq!(f(40).to_bits(), (1.0f64 / 24.0).to_bits());
    assert_eq!(f(48).to_bits(), (1.0f64 / 120.0).to_bits());
    // LN2HI has 36 significant bits
    assert_eq!(f(8).to_bits() & ((1u64 << 17) - 1), 0);
}

#[test]
fn a2_exp_k_within_one_ulp_over_the_sweep() {
    let args = sweep_args();
    assert_eq!(args.len(), 4101);
    let (mut differs, mut max_ulp) = (0u64, 0u64);
    for &x in &args {
        let y = exp_k(x);
        if x == -708.0 {
            assert_eq!(y.to_bits(), 0.0f64.to_bits(), "exp_k(-708) is 0.0 by the law's cut-off");
            continue;
        }
        let h = x.exp();
        let u = ulp_diff(y, h);
        assert!(u <= 1, "exp_k({x}) = {y:e} is {u} ulp from the host's {h:e}");
        if y.to_bits() != h.to_bits() {
            differs += 1;
        }
        max_ulp = max_ulp.max(u);
    }
    println!("A2: exp_k differs from the host's exp at {differs} of 4100 sweep arguments, largest {max_ulp} ulp");
    // the trap
    let r = std::panic::catch_unwind(|| exp_k(TRAP_ARG));
    assert!(r.is_err(), "exp_k(709.5) must trap");
    let r = std::panic::catch_unwind(|| exp_k(f64::NAN));
    assert!(r.is_err(), "exp_k(NaN) must trap");
    // the kernel mirror's own a_exp is exp_k
    let m = Mirror::kernel();
    for &x in &args {
        assert_eq!(m.a_exp(x).to_bits(), exp_k(x).to_bits());
    }
}

// ------------------------------------------------------------------ A0: the mirror against Sim

fn compare<E: Fn(f64) -> f64>(sim: &Sim, m: &Mirror<E>, what: &str) {
    bits_eq(sim.dt(), m.a_dt(), &format!("{what}: dt"));
    assert_eq!(sim.pair_switch(), None, "{what}: pair_switch");
    assert_eq!(sim.n, m.a_n() as usize, "{what}: n");
    for i in 0..sim.n {
        let a = &sim.atoms[i];
        let b = m.atom(i);
        for (k, v) in [a.x, a.y, a.z, a.vx, a.vy, a.vz].iter().enumerate() {
            bits_eq(*v, b[k], &format!("{what}: atom {i} component {k}"));
        }
        assert_eq!(sim.coarse.get(i).copied().unwrap_or(false), m.is_coarse(i), "{what}: coarse {i}");
    }
    bits_eq(sim.e_kin, m.a_e_kin(), &format!("{what}: e_kin"));
    bits_eq(sim.e_pair, m.a_e_pair(), &format!("{what}: e_pair"));
    bits_eq(sim.energy(), m.a_e_kin() + m.a_e_pair(), &format!("{what}: energy"));
    bits_eq(sim.work.acuity, m.a_work(), &format!("{what}: work.acuity"));
    assert_eq!(sim.acuity_work.pairs_fine as i64, m.a_fine(), "{what}: fine");
    assert_eq!(sim.acuity_work.pairs_skipped as i64, m.a_skip(), "{what}: skipped");
    assert_eq!(sim.acuity_work.transitions as i64, m.a_transitions(), "{what}: transitions");
    assert_eq!(sim.steps as i64, m.a_steps(), "{what}: steps");
    assert_eq!(sim.frame as i64, m.frames(), "{what}: frame");
    bits_eq(sim.drift_peak, m.a_drift_peak(), &format!("{what}: drift_peak"));
    bits_eq(sim.momentum_residual_peak, m.a_mom_peak(), &format!("{what}: momentum residual peak"));
    bits_eq(sim.momentum_bound(), m.a_mom_bound(), &format!("{what}: momentum bound"));
    bits_eq(sim.e_rel_max, m.e_rel_max(), &format!("{what}: e_rel_max"));
    bits_eq(sim.timescale.k_env, m.k_env(), &format!("{what}: k_env"));
    assert_eq!(sim.pair_count, m.pair_count(), "{what}: pair count");
    for k in 0..sim.pair_count {
        let p = &sim.pairs[k];
        let (e_rel, bonded, r_out) = m.reading(k);
        bits_eq(p.e_rel, e_rel, &format!("{what}: pair {k} e_rel"));
        bits_eq(p.r_outer, r_out, &format!("{what}: pair {k} r_outer"));
        assert_eq!(p.bonded, bonded, "{what}: pair {k} bonded");
    }
    let rows: Vec<_> = sim.holons.live_rows().collect();
    let mine = m.live_rows();
    assert_eq!(rows.len(), mine.len(), "{what}: live rows");
    assert_eq!(sim.holons.molecule_count(), mine.len(), "{what}: molecule count");
    for ((slot, r), l) in rows.iter().zip(mine.iter()) {
        assert_eq!(*slot, l.slot, "{what}: row slot");
        assert_eq!((r.members[0] as usize, r.members[1] as usize), (l.m0, l.m1), "{what}: row members");
        bits_eq(r.e_bond, l.e_bond, &format!("{what}: row e_bond"));
        bits_eq(r.closure_defect, l.defect, &format!("{what}: row defect"));
        bits_eq(r.closure_defect_peak, l.peak, &format!("{what}: row peak"));
        bits_eq(r.closure_defect_at_formation, l.defect0, &format!("{what}: row defect0"));
    }
}

/// A restored `Sim` is a fresh lattice.
fn same_state(a: &Sim, b: &Sim) {
    bits_eq(a.dt(), b.dt(), "restore: dt");
    assert_eq!(a.n, b.n);
    for i in 0..a.n {
        let (p, q) = (&a.atoms[i], &b.atoms[i]);
        for (k, (u, v)) in [(p.x, q.x), (p.y, q.y), (p.z, q.z), (p.vx, q.vx), (p.vy, q.vy), (p.vz, q.vz)].iter().enumerate() {
            bits_eq(*u, *v, &format!("restore: atom {i} component {k}"));
        }
    }
    bits_eq(a.e_kin, b.e_kin, "restore: e_kin");
    bits_eq(a.e_pair, b.e_pair, "restore: e_pair");
    bits_eq(a.energy(), b.energy(), "restore: energy");
    bits_eq(a.work.acuity, b.work.acuity, "restore: work.acuity");
    assert_eq!(a.steps, b.steps);
}

/// A7 on one frame boundary: tagged marks = `n - live`, tags distinct and after every atom mark, an
/// untagged mark per fine atom and none for a coarse one, the two members of a row share a coarse flag,
/// flags bit 2 iff slot 0.
fn check_marks<E: Fn(f64) -> f64>(m: &Mirror<E>, curve0: bool, what: &str) {
    let b = m.marks_bytes();
    assert_eq!(b.len(), m.mark_count() as usize * MARK_BYTES, "{what}");
    let n = m.a_n() as usize;
    let rows = m.live_rows();
    let (mut tags, mut untagged, mut seen_tagged) = (Vec::new(), 0usize, false);
    for r in b.chunks(MARK_BYTES) {
        let tag = u32::from_le_bytes(r[44..48].try_into().unwrap());
        let (kind, flags) = (r[48], r[50]);
        assert_eq!(kind, 7, "{what}: kind");
        assert_eq!(flags & 4 != 0, curve0, "{what}: the DECLARED bit");
        if tag == 0 {
            assert!(!seen_tagged, "{what}: an untagged mark after a tagged one");
            assert_eq!(flags & 3, 0, "{what}: an atom mark is neither pinned nor coarse");
            untagged += 1;
        } else {
            seen_tagged = true;
            assert_eq!(flags & 1, 1, "{what}: a tagged mark is pinned");
            assert_eq!((flags >> 1) & 1 == 1, m.is_coarse(tag as usize - 1), "{what}: coarse bit of tag {tag}");
            tags.push(tag);
        }
    }
    assert_eq!(tags.len(), n - rows.len(), "{what}: tagged marks");
    tags.sort_unstable();
    tags.dedup();
    assert_eq!(tags.len(), n - rows.len(), "{what}: tags distinct");
    assert_eq!(untagged, (0..n).filter(|&i| !m.is_coarse(i)).count(), "{what}: untagged marks");
    for r in &rows {
        assert_eq!(m.is_coarse(r.m0), m.is_coarse(r.m1), "{what}: a row's members share a coarse flag");
    }
}

fn sum_of_ledger(b: &[u8]) -> f64 {
    ledger_rows(b).iter().fold(0.0f64, |a, r| a + r.3)
}

/// ACUITY-B's two runs on curve `c`: `Mirror::host()` against `Sim` at every boundary, then the kernel's
/// mirror (the exponential is `exp_k`, counted against the host's at every call) against the record.
fn curve_case(c: usize) {
    let frame = AcuityFrame { center: [20.0; 3], half: 10.0 };
    let mut host = Mirror::host();

    // the unframed run
    let mut full = lattice_sim(c);
    let start = full.checkpoint();
    host.a_boot();
    assert_eq!(host.a_init(c as i32, 1, 1, 0), 1);
    compare(&full, &host, "unframed, init");
    for f in 0..32 {
        full.step_frame(64);
        let r = host.a_frame(1);
        assert_eq!(r, host.mark_count());
        compare(&full, &host, &format!("curve {c} unframed, frame {}", f + 1));
        check_marks(&host, c == 0, &format!("curve {c} unframed, frame {}", f + 1));
    }
    host.a_snapshot();
    let full_peak = full.holons.live_rows().map(|(_, r)| r.closure_defect_peak).fold(0.0f64, f64::max);
    bits_eq(host.a_ref_peak(), full_peak, "ref_peak");
    bits_eq(host.a_peak(), full_peak, "peak");
    let d_e = full.active_d_e().abs().max(f64::MIN_POSITIVE);
    let full_bound = full.drift_bound();
    let full_t = full.temperature();
    let full_pos: Vec<[f64; 3]> = (0..full.n).map(|i| [full.atoms[i].x, full.atoms[i].y, full.atoms[i].z]).collect();
    drop(full);

    // the framed run, from the same checkpoint
    let fresh = lattice_sim(c);
    let mut framed = lattice_sim(c);
    framed.restore(&start).expect("the same start");
    same_state(&framed, &fresh);
    framed.set_acuity(Some(frame));
    let observed: Vec<usize> =
        (0..fresh.n).filter(|&i| frame.contains([fresh.atoms[i].x, fresh.atoms[i].y, fresh.atoms[i].z])).collect();
    assert_eq!(observed.len(), 8, "the cube holds the 2^3 atoms at 15 and 25");
    host.a_init(c as i32, 1, 1, 0);
    host.a_set_frame(20.0, 20.0, 20.0, 10.0);
    compare(&framed, &host, "framed, init");
    for f in 0..32 {
        framed.step_frame(64);
        let r = host.a_frame(1);
        assert_eq!(r, host.mark_count());
        compare(&framed, &host, &format!("curve {c} framed, frame {}", f + 1));
        check_marks(&host, c == 0, &format!("curve {c} framed, frame {}", f + 1));
    }
    let framed_peak = framed.holons.live_rows().map(|(_, r)| r.closure_defect_peak).fold(0.0f64, f64::max);
    bits_eq(host.a_peak(), framed_peak, "framed peak");
    let framed_bound = framed.drift_bound();
    // the rms of ACUITY-B's G3, by `acuity_b.rs`'s own formula over the minimum image
    let edge = 40.0f64;
    let md = |d: f64| d - edge * (d / edge).round();
    let mut sq = 0.0;
    for &i in &observed {
        let dx = md(framed.atoms[i].x - full_pos[i][0]);
        let dy = md(framed.atoms[i].y - full_pos[i][1]);
        let dz = md(framed.atoms[i].z - full_pos[i][2]);
        sq += dx * dx + dy * dy + dz * dz;
    }
    let rms_sim = (sq / observed.len().max(1) as f64).sqrt();
    let rms_host = host.a_rms();
    bits_eq(rms_sim, rms_host, "G3 rms");
    let w = framed.acuity_work;
    println!(
        "curve {c}, Sim: fine {} skipped {} transitions {}; work.acuity {:+.6e}; drift {:.3e} (bound {:.3e}); momentum residual {:.3e} (bound {:.3e}); T full {:.2} K framed {:.2} K; rms {:.4}; peaks full {:.4e} framed {:.4e}; |diff|/D_e {:.4}",
        w.pairs_fine,
        w.pairs_skipped,
        w.transitions,
        framed.work.acuity,
        framed.drift_peak,
        framed_bound,
        framed.momentum_residual_peak,
        framed.momentum_bound(),
        full_t,
        framed.temperature(),
        rms_host,
        full_peak,
        framed_peak,
        (framed_peak - full_peak).abs() / d_e
    );
    // the host mirror against the record
    assert_eq!(host.a_refusals(), 0, "no frame cuts a molecule");
    let defect = (framed_peak - full_peak).abs() / d_e;
    if c == 0 {
        assert_eq!((w.pairs_fine, w.pairs_skipped, w.transitions), (974848, 3153920, 56));
        assert_eq!(
            (host.a_fine(), host.a_skip(), host.a_transitions()),
            (974848, 3153920, 56)
        );
        assert_eq!(format!("{:.4}", rms_host), "0.0176");
        assert_eq!(format!("{:.4e}", full_peak), "4.3431e-2");
        assert_eq!(format!("{:.4e}", framed_peak), "3.6198e-2");
        assert_eq!(format!("{:.4}", defect), "0.0414");
        assert_eq!(format!("{:+.6e}", framed.work.acuity), "+8.048375e-3");
        assert_eq!(format!("{:.3e}", framed.drift_peak), "1.792e-4");
        assert_eq!(format!("{:.3e}", framed.momentum_residual_peak), "2.242e-13");
        assert_eq!(format!("{:.3e}", framed.momentum_bound()), "9.432e-10");
        assert_eq!(format!("{:.3e}", framed_bound), "2.882e-3");
    }
    // the ledger: the sum of the tier-4 quantities is `work` by bits, left to right
    bits_eq(sum_of_ledger(&host.ledger_bytes()), host.a_work(), "work is the sum of the ledger");
    let lr = ledger_rows(&host.ledger_bytes());
    if c == 0 {
        assert_eq!(lr.len(), 2, "the ledger holds exactly two tier-4 rows");
        assert_eq!((lr[0].0, lr[0].1, lr[0].2, lr[0].4), (0, 4, 1, 56.0));
        assert!(lr[0].3.abs() < 1e-15, "the dir-1 quantity {:e} is below 1e-15", lr[0].3);
        assert_eq!((lr[1].0, lr[1].1, lr[1].2, lr[1].4), (0, 4, 3, 1540.0));
    }
    assert!(lr.len() < LEDGER_ROWS);
    // the kernel's mirror: exp_k, counted against the host's exp at every call
    let calls = Cell::new(0u64);
    let differ = Cell::new(0u64);
    let worst = Cell::new(0u64);
    let mut km = Mirror::with_exp(|x: f64| {
        let y = exp_k(x);
        let h = x.exp();
        calls.set(calls.get() + 1);
        if y.to_bits() != h.to_bits() {
            differ.set(differ.get() + 1);
        }
        worst.set(worst.get().max(ulp_diff(y, h)));
        y
    });
    let a = run_acuity4(&mut km, c as i32);
    assert_eq!(a.init_ret, [1, 1]);
    println!(
        "A2: curve {c}: exp_k differs from the host's exp at {} of {} calls made by acuity4({c}), largest {} ulp",
        differ.get(),
        calls.get(),
        worst.get()
    );
    assert!(worst.get() <= 1, "exp_k is within 1 ulp of the host's exp at every argument acuity4 passes it");
    println!("# curve {c}, the kernel's exp:\n{}", a.log_lines());
    // A4: momentum at every frame, drift at the end of each run
    for (k, fr) in a.frames.iter().enumerate() {
        assert!(fr.mom_peak <= fr.mom_bound, "A4: momentum residual {:e} over its bound {:e} at record {k}", fr.mom_peak, fr.mom_bound);
    }
    assert!(a.frames[31].drift_peak <= full_bound, "A4: unframed drift {:e} over {:e}", a.frames[31].drift_peak, full_bound);
    assert!(a.frames[63].drift_peak <= framed_bound, "A4: framed drift {:e} over {:e}", a.frames[63].drift_peak, framed_bound);
    bits_eq(sum_of_ledger(&a.ledger), a.frames[63].work, "A4: work is the sum of the kernel mirror's ledger");
    // A3 (slot 0) and A5
    let r = a.reading();
    let last = a.frames.last().unwrap();
    if c == 0 {
        assert_eq!((last.fine, last.skip, last.transitions, last.refusals), (974848, 3153920, 56, 0));
        let lr = ledger_rows(&a.ledger);
        assert_eq!(lr.len(), 2);
        assert_eq!((lr[0].0, lr[0].1, lr[0].2, lr[0].4), (0, 4, 1, 56.0));
        assert!(lr[0].3.abs() < 1e-15);
        assert_eq!((lr[1].0, lr[1].1, lr[1].2, lr[1].4), (0, 4, 3, 1540.0));
        assert_eq!(r.rms, "0.0176");
        assert_eq!(r.peak_full, "4.3431e-2");
        assert_eq!(r.peak_framed, "3.6198e-2");
        assert_eq!(r.defect_diff, "0.0414");
        assert_eq!(r.work, "+8.048375e-3");
        assert_eq!(r.drift, "1.792e-4");
        assert_eq!(r.mom_bound, "9.432e-10");
    }
    let (rms_k, diff_k) = (a.rms, (a.peak - a.ref_peak).abs() / d_e);
    println!("A5: curve {c}: rms {rms_k:.4} bohr (budget 0.5), |peak - ref_peak|/D_e {diff_k:.4} (budget 0.10)");
    if c == 0 {
        assert!(rms_k <= 0.5 && diff_k <= 0.10, "A5 on slot 0");
    }
    // the host mirror and the kernel mirror differ only through the exponential: the integers agree
    assert_eq!((last.fine, last.skip, last.transitions), (host.a_fine(), host.a_skip(), host.a_transitions()));
}

#[test]
fn a0_a3_a4_slot0_the_record() {
    big(|| curve_case(0));
}

#[test]
fn a0_a4_a5_slot1_the_derived_curve() {
    big(|| curve_case(1));
}

#[test]
fn a0_mass_against_s3() {
    let m = nucleus3::rows()[0].mass_u * 1822.888486209;
    assert!((M_H - m).abs() <= 1e-3, "M_H {M_H} against S3's row {m}: {:e}", (M_H - m).abs());
    println!("A0: |M_H - mass_u(1H)*1822.888486209| = {:.3e}", (M_H - m).abs());
}

// ------------------------------------------------------------------ the fence

fn fence_checks<E: Fn(f64) -> f64>(m: &mut Mirror<E>, which: &str) {
    let (recs, ledger) = run_fence4(m);
    assert_eq!(recs.len(), 8);
    // the inits: (1,2), (2,4), (92,238) refused, (1,1) taken
    for (k, r) in recs[..3].iter().enumerate() {
        assert_eq!((r.ret, r.n, r.init_refusals, r.count), (0, 0, k as i32 + 1, 0), "{which}: refused init {k}");
        assert_eq!((r.live, r.refusals, r.fine, r.skip, r.transitions, r.ledger_count), (0, 0, 0, 0, 0, 0));
    }
    assert_eq!((recs[3].ret, recs[3].n, recs[3].init_refusals, recs[3].ledger_count, recs[3].count), (1, 2, 3, 0, 0));
    // three unframed frames: the molecule's row forms at the third boundary
    assert_eq!(recs[4].live, 1, "{which}: the row forms by the third boundary");
    assert_eq!((recs[4].refusals, recs[4].fine, recs[4].skip, recs[4].transitions, recs[4].ledger_count), (0, 0, 0, 0, 0));
    assert_eq!(recs[4].ret, 3, "{which}: one row mark and two atom marks");
    // the straddling frame: one refusal per substep, the molecule stays fine
    assert_eq!((recs[5].refusals, recs[5].fine, recs[5].skip, recs[5].transitions, recs[5].live), (64, 64, 0, 0, 1));
    // the frame that excludes both: coarsen, 2 transitions, rows (256, dir 1) and (256, dir 3)
    assert_eq!((recs[6].refusals, recs[6].fine, recs[6].skip, recs[6].transitions, recs[6].ledger_count), (64, 64, 64, 2, 2));
    assert_eq!(recs[6].ret, 1, "{which}: a coarse molecule is one tagged mark");
    // the everything frame: refine, 2 more transitions, rows (320, dir 2) and (320, dir 3)
    assert_eq!((recs[7].refusals, recs[7].fine, recs[7].skip, recs[7].transitions, recs[7].ledger_count), (64, 128, 64, 4, 4));
    assert_eq!(recs[7].ret, 3);
    let lr = ledger_rows(&ledger);
    assert_eq!(lr.len(), 4);
    assert_eq!((lr[0].0, lr[0].1, lr[0].2, lr[0].4), (256, 4, 1, 2.0));
    assert_eq!((lr[1].0, lr[1].1, lr[1].2, lr[1].4), (256, 4, 3, 1.0));
    assert_eq!((lr[2].0, lr[2].1, lr[2].2, lr[2].4), (320, 4, 2, 2.0));
    assert_eq!((lr[3].0, lr[3].1, lr[3].2, lr[3].4), (320, 4, 3, 1.0));
    assert!(lr[0].3 < 0.0, "{which}: the dir-1 quantity {:e} is below zero", lr[0].3);
    assert!((lr[0].3 + lr[2].3).abs() <= 2.0f64.powi(-55), "{which}: dir-2 {:e} against minus dir-1 {:e}", lr[2].3, lr[0].3);
    // closure: work is the left-to-right sum of the tier-4 quantities
    bits_eq(sum_of_ledger(&ledger), m.a_work(), &format!("{which}: work is the sum of the ledger"));
    // A7 at the end
    check_marks(m, true, &format!("{which}: fence end"));
}

#[test]
fn fence4_counts_on_both_mirrors() {
    fence_checks(&mut Mirror::kernel(), "kernel mirror");
    fence_checks(&mut Mirror::host(), "host mirror");
}

#[test]
fn a_init_refusals_leave_the_scene_alone() {
    let mut m = Mirror::kernel();
    assert_eq!(m.a_init(0, 1, 1, 0), 1);
    let (d, n) = (m.a_atoms_digest(), m.a_n());
    // curve out of range, scene out of range, S3 holds no (1,2), curve 0 does not serve helium
    assert_eq!(m.a_init(2, 1, 1, 0), 0);
    assert_eq!(m.a_init(-1, 1, 1, 0), 0);
    assert_eq!(m.a_init(0, 1, 1, 2), 0);
    assert_eq!(m.a_init(0, 1, 2, 0), 0);
    assert_eq!(m.a_init(1, 2, 4, 0), 0);
    assert_eq!(m.a_init_refusals(), 5);
    assert_eq!((m.a_atoms_digest(), m.a_n()), (d, n));
    // a good init does not clear the count of refusals
    assert_eq!(m.a_init(1, 1, 1, 1), 1);
    assert_eq!(m.a_init_refusals(), 5);
    assert_eq!(m.a_n(), 2);
}

//! DRIFT-1: under a drive along one direction, does a held pattern's speed change, by how much, and what keeps the books?
//! Stake `conformance/omega/DRIFT1_STAKE.md` and amendment `DRIFT1_AMEND1.md` (frozen). The reading of each section and what is not
//! implemented: `conformance/omega/DRIFT1_CODE_NOTES.md`. The instrument is `holon_closure::drift` (with `held_reads` and `held_charge`
//! unchanged); this file is the gates (section 8, amendment G-TB), Part B and the reads (sections 4, 6), the lines (section 9), the packet
//! check (section 7), the time-boundary reads (amendment) and the plants (section 10). Plain text records, one fact per line; a final BRANCH
//! line per family; a block VALUES (section 14 and the amendment).
//!
//! Usage:  drift1 gates   [--lattice N] [--box L]   every gate
//!         drift1 modes   [--lattice N] [--no-gates]  Part B, the reads, lines D Z O CH CH2 SER NA LK RAT, VALUES
//!         drift1 packet  [--lattice N] [--box L] [--no-gates]  the walker checks, line PKT
//!         drift1 tb      [--lattice N] [--no-gates]  the amendment's time-boundary reads, TB1 to TB3
//!         drift1 plants  [n|all] [--lattice N] [--box L]  each plant its own run of the check that must convict it
//! `--lattice` is the held-set lattice: 32 is the staked one, 16 the cross-check. `--box L` overrides the packet box (cells per axis, a
//! power of two) for development runs only: the staked box is the rule of section 7 and a run with another box says so and fails G-WRAP.
//! Threads: env HELD_THREADS (default 4). Deterministic: no clock in the output except the final seconds line.
// SPEC_S1X section 4: the moved host. This file is examples/drift1.rs at 10559da8 (sha256 0ca55378...) with three changes and no
// other: these imports (the host arithmetic reads the frozen crate; every function of section 2 is answered by `bx`, which the
// explicit names below put ahead of the glob imports), `--backend` in main, and the request file a table backend writes at the end.
mod bx;
#[allow(unused_imports)]
use bx::{adiabatic_disp, band_velocity, beat, beat_driven, c1c2, exact_run, omega_jets, omega_of, r_k, r_k_lowest, v_driven, v_of};
use drift1_frozen::drift::*;
use drift1_frozen::held_charge;
use drift1_frozen::held_reads::*;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::time::Instant;

const EPS3: [f64; 3] = [0.0125, 0.025, 0.05];
const NCS: [usize; 3] = [64, 128, 256];
const PSI: f64 = PI / 4.0;

struct Ctx {
    l: usize,
    th: usize,
    pats: Vec<Pat>,
    orbs: Vec<Orb>,
    box_cells: Option<usize>,
    l1: f64,
    l2: f64,
}

struct Out {
    name: &'static str,
    ok: bool,
    detail: String,
}

/// A gate with nothing to read fails: `read` counts the items compared.
fn mk(name: &'static str, read: usize, bad: usize, detail: String) -> Out {
    Out { name, ok: read > 0 && bad == 0, detail: format!("read {} bad {}: {}", read, bad, detail) }
}

fn ok_str(b: bool) -> &'static str {
    if b {
        "green"
    } else {
        "RED"
    }
}

fn edge_any(p: &Pat) -> bool {
    p.edge.iter().any(|&e| e)
}

fn maxabs(a: [f64; 3], b: [f64; 3]) -> f64 {
    (0..3).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max)
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn along_perp(v: [f64; 3], a: usize) -> (f64, f64) {
    let p2 = (0..3).filter(|&i| i != a).map(|i| v[i] * v[i]).sum::<f64>();
    (v[a], p2.sqrt())
}

fn fmt3(v: [f64; 3]) -> String {
    format!("({:+.9e},{:+.9e},{:+.9e})", v[0], v[1], v[2])
}

/// The three patterns of the packet check: the first in `m32` order of each of the period-3, period-6 and three-place classes among the
/// patterns with no component at `+-pi` (section 7).
fn packet_patterns(c: &Ctx) -> Vec<(&'static str, usize)> {
    let mut out = Vec::new();
    let classes: [(&str, Box<dyn Fn(&Pat) -> bool>); 3] = [("period3", Box::new(|p: &Pat| p.period == 3)), ("period6", Box::new(|p: &Pat| p.period == 6)), ("three-place", Box::new(|p: &Pat| p.places.len() == 3))];
    for (name, f) in classes.iter() {
        if let Some(i) = c.pats.iter().position(|p| !edge_any(p) && f(p)) {
            out.push((*name, i));
        }
    }
    out
}

/// The packet's sizing (section 7): `(L cells, sigma_k, sigma_tot)`; with `--box` the same `sigma_k` rule at that fixed `L`.
fn sizing(c: &Ctx, n_frames: f64) -> (usize, f64, f64) {
    match c.box_cells {
        None => box_for(c.l1, n_frames),
        Some(l) => {
            let opt = 1.0 / (2.0 * c.l1 * n_frames).sqrt();
            let step = 2.0 * PI / l as f64;
            let sk = ((opt / step).round().max(1.0)) * step;
            let st = ((1.0 / (2.0 * sk)).powi(2) + (sk * c.l1 * n_frames).powi(2)).sqrt();
            (l, sk, st)
        }
    }
}

fn spec(c: &Ctx, pi: usize, a: usize, lam: Vec<f64>, fault: Fault, fd: Option<FlavourDrive>) -> PacketSpec {
    let (l, sk, _) = sizing(c, 3.0 * 64.0);
    let lam0 = lam[0];
    PacketSpec { k0: c.pats[pi].k, a, sigma_k: sk, l_cells: l, lam, lam0, fault, flavour: fd, threads: c.th, minus: false }
}

// ------------------------------------------------------------------------------------------------------------------------------
// gates (section 8)
// ------------------------------------------------------------------------------------------------------------------------------

const WANT_COUNTS: [usize; 15] = [0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12];
const WANT_SINGLE: [usize; 15] = [0, 0, 8, 2, 2, 0, 0, 8, 2, 2, 0, 0, 8, 2, 2];

fn list_for(l: usize, th: usize, fault: Fault) -> Vec<held_charge::HeldMode> {
    let plant = if fault.is(10) { held_charge::Plant::HeldFromE1 } else { held_charge::Plant::None };
    held_charge::held_list(l, plant, th)
}

/// G-A held set (section 8). Prints the edge patterns, edge pairs and edge orbits.
fn gate_a(c: &Ctx, fault: Fault) -> Out {
    let list = list_for(c.l, c.th, fault);
    let mut counts = [0usize; 15];
    let mut single = [0usize; 15];
    let mut by_n: BTreeMap<usize, usize> = BTreeMap::new();
    for h in &list {
        for &p in &h.places {
            counts[p] += 1;
        }
        if h.places.len() == 1 {
            single[h.places[0]] += 1;
        }
        *by_n.entry(h.places.len()).or_insert(0) += 1;
    }
    let distinct = list.len();
    let mult4 = list.iter().all(|h| h.m32.iter().all(|m| m % 4 == 0));
    let n123 = (by_n.get(&1).copied().unwrap_or(0), by_n.get(&2).copied().unwrap_or(0), by_n.get(&3).copied().unwrap_or(0));
    let (_, orbs) = patterns_of(&list);
    let orb_ok = orbs.len() == 36 && orbs.iter().all(|o| o.members.len() == 3);
    let ok = counts == WANT_COUNTS && distinct == 108 && single == WANT_SINGLE && n123 == (36, 60, 12) && mult4 && orb_ok;
    let detail = format!("lattice {}: counts {:?}; distinct {}; one-place per place {:?}; by number of places {:?}; every m32 a multiple of 4 {}; orbits {} (size 3: {})", c.l, counts, distinct, single, n123, mult4, orbs.len(), orb_ok);
    let (pats, _) = patterns_of(&list);
    let eds: Vec<usize> = (0..pats.len()).filter(|&i| edge_any(&pats[i])).collect();
    let pairs: usize = pats.iter().map(|p| p.edge.iter().filter(|&&e| e).count()).sum();
    let eo: Vec<usize> = (0..orbs.len()).filter(|&i| orbs[i].edge).collect();
    println!("EDGE patterns {} (any j_a = 4): {:?}", eds.len(), eds.iter().map(|&i| pats[i].m32).collect::<Vec<_>>());
    println!("EDGE pairs {} (pattern, axis with j_a = 4)", pairs);
    println!("EDGE orbits {}: {:?}", eo.len(), eo);
    Out { name: "G-A held set", ok: ok && !list.is_empty(), detail }
}

fn gate_x(c: &Ctx, fault: Fault) -> Out {
    let cross = match c.l {
        32 => 16,
        16 => 32,
        _ => 16,
    };
    let a = list_for(c.l, c.th, fault);
    let b = held_charge::held_list(cross, held_charge::Plant::None, c.th);
    let same = a.len() == b.len() && a.iter().zip(b.iter()).all(|(x, y)| x.m32 == y.m32 && x.places == y.places);
    let k_same = a.iter().zip(b.iter()).all(|(x, y)| (0..3).all(|i| (lift_m32(x.m32)[i] - lift_m32(y.m32)[i]).abs() < 1e-15));
    mk("G-X cross lattice", a.len().min(b.len()), (!(same && k_same)) as usize, format!("lattice {} against {}: {} patterns, same m32 and place sets {}, same lifted momenta {}", c.l, cross, a.len(), same, k_same))
}

fn gate_v(c: &Ctx, fault: Fault) -> Out {
    let (mut bad, mut worst_excess, mut worst_fd) = (0usize, 0.0f64, 0.0f64);
    for p in &c.pats {
        let v = v_of(p.k, fault);
        let s = norm3(v);
        let (lo, hi) = if p.period == 3 { (0.324082, 0.511443) } else { (0.272666, 0.623391) };
        let ex = (lo - s).max(s - hi).max(0.0);
        worst_excess = worst_excess.max(ex);
        let w = group_velocity_beat(p.k);
        worst_fd = worst_fd.max(maxabs(v, w));
        if ex > 1e-6 || (fault == Fault::NONE && maxabs(v, w) > 1e-8) {
            bad += 1;
        }
    }
    mk("G-V banked speeds", c.pats.len(), bad, format!("worst excess over the class range {:.3e} (bar 1e-6; banked worst 1.951e-7); worst |v_jets - group_velocity_beat| {:.3e} (bar 1e-8)", worst_excess, worst_fd))
}

/// The walker against `Walk3` (cycle = true, 8 beats = 24 frames) from the centre delta on 32 cells.
fn gate_w3(c: &Ctx, fault: Fault) -> Out {
    let mut w = Walker::new_delta(64, c.th, fault);
    let mut r = holon_closure::walk3::Walk3::new();
    r.cycle = !fault.is(16);
    for _ in 0..24 {
        w.frame(None, None, false);
        r.step();
    }
    let nn = 64 * 64 * 64;
    let (mut diff_bits, mut maxd) = (0usize, 0.0f64);
    let (mut cw, mut cr, mut nw, mut nr) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    for i in 0..nn {
        let cc = r.cell(i);
        let x = (i & 63) as f64;
        let rr = cc;
        let mut wr = 0.0;
        let mut rho_r = 0.0;
        for q in 0..4 {
            let g = w.cells[4 * i + q];
            if g.to_bits() != rr[q].to_bits() {
                diff_bits += 1;
            }
            maxd = maxd.max((g - rr[q]).abs());
            wr += g * g;
            rho_r += rr[q] * rr[q];
        }
        nw += wr;
        nr += rho_r;
        cw += x * wr;
        cr += x * rho_r;
    }
    let dc = (cw / nw - cr / nr).abs() / 2.0;
    let dn = (nw - nr).abs();
    let bad = (diff_bits > 0 || dc > 1e-9 || dn > 1e-12) as usize;
    mk("G-W3 referee", nn, bad, format!("walker against Walk3 (cycle {}) after 24 frames on 64 half-cells: sites differing in bits {} (of {} values), largest difference {:.3e}, centre difference {:.3e} cells (bar 1e-9), norm difference {:.3e} (bar 1e-12)", !fault.is(16), diff_bits, 4 * nn, maxd, dc, dn))
}

/// One beat of the walker on the plane wave `exp(i k_h x)` with the spinor `e_s`, read at the origin: the matrix column `s` of the beat.
fn plane_beat(n: usize, m: [i64; 3], a: usize, lam: f64, minus: bool, fault: Fault, th: usize) -> M2 {
    let mut cols = [[(0.0, 0.0); 2]; 2];
    for s in 0..2 {
        let mut cells = vec![0.0f64; 4 * n * n * n];
        for z in 0..n {
            for y in 0..n {
                for x in 0..n {
                    let ph = 2.0 * PI * (m[0] * x as i64 + m[1] * y as i64 + m[2] * z as i64) as f64 / n as f64;
                    let i = x + n * (y + n * z);
                    cells[4 * i + 2 * s] = ph.cos();
                    cells[4 * i + 2 * s + 1] = ph.sin();
                }
            }
        }
        let mut w = Walker::from_cells(n, cells, th, fault);
        w.beat(Some((a, lam)), None, minus);
        cols[s] = [(w.cells[0], w.cells[1]), (w.cells[2], w.cells[3])];
    }
    [[cols[0][0], cols[1][0]], [cols[0][1], cols[1][1]]]
}

fn m2diff(a: &M2, b: &M2) -> f64 {
    let mut m = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            m = m.max((a[i][j].0 - b[i][j].0).abs()).max((a[i][j].1 - b[i][j].1).abs());
        }
    }
    m
}

/// The three patterns' half-cell momentum indices on a 16 half-cell row: `k_a = pi j/4`, so `m = j` (mod 16).
fn plane_idx(p: &Pat) -> [i64; 3] {
    p.j
}

fn gate_lift(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let mut detail = String::new();
    // (a) the extra turn on a delta equals the finite-row weights
    let n = 32usize;
    let mut worst_a = 0.0f64;
    let mut worst_cf = 0.0f64;
    for &(z, lam) in &[(1usize, 0.0125), (1, 0.025), (1, 0.05), (2, 0.0125), (2, 0.025), (2, 0.05)] {
        let mut w = Walker::new_delta(n, c.th, fault);
        let cc = n / 2;
        let i0 = cc + n * (cc + n * cc);
        w.cells[4 * i0] = std::f64::consts::FRAC_1_SQRT_2;
        w.cells[4 * i0 + 2] = std::f64::consts::FRAC_1_SQRT_2;
        w.extra_turn(0, z, lam, false);
        let beta = lam * z as f64 / 2.0;
        let ker = kernel_weights(beta, n / 2);
        for cell in 0..n / 2 {
            let x = (cc + 2 * cell) % n;
            let i = x + n * (cc + n * cc);
            let got = (w.cells[4 * i], w.cells[4 * i + 1]);
            let want = (ker[cell].0 * std::f64::consts::FRAC_1_SQRT_2, ker[cell].1 * std::f64::consts::FRAC_1_SQRT_2);
            let d = (got.0 - want.0).abs().max((got.1 - want.1).abs());
            worst_a = worst_a.max(d);
            let cf = kernel_closed(beta, n / 2, cell);
            worst_cf = worst_cf.max((cf.0 - ker[cell].0).abs().max((cf.1 - ker[cell].1).abs()));
            read += 1;
            if d > 1e-12 {
                bad += 1;
            }
            let io = ((x + 1) % n) + n * (cc + n * cc);
            if w.cells[4 * io].abs() > 1e-12 {
                bad += 1;
            }
        }
    }
    detail += &format!("(a) delta kernel, 6 cases, worst |walker - w_n| {:.3e} (bar 1e-12), closed form against the direct sum {:.3e}; ", worst_a, worst_cf);
    // (b) plane waves at k_h and k_h + pi
    let (pa, pb) = {
        let ps = packet_patterns(c);
        (ps.first().map(|x| x.1), ps.get(1).map(|x| x.1))
    };
    let mut worst_b = 0.0f64;
    let mut worst_rule = 0.0f64;
    for pi in [pa, pb].iter().flatten() {
        let p = &c.pats[*pi];
        for a in 0..3 {
            let lam = 0.05;
            let m0 = plane_idx(p);
            let mut m1 = m0;
            m1[a] += 8;
            let b0 = plane_beat(16, m0, a, lam, false, fault, c.th);
            let b1 = plane_beat(16, m1, a, lam, false, fault, c.th);
            let rule = mat_of_q(beat(true, scaled(p.k, a, lam)));
            worst_b = worst_b.max(m2diff(&b0, &b1));
            worst_rule = worst_rule.max(m2diff(&b0, &rule));
            read += 1;
            if m2diff(&b0, &b1) > 1e-12 || m2diff(&b0, &rule) > 1e-12 {
                bad += 1;
            }
        }
    }
    detail += &format!("(b) k_h against k_h + pi worst {:.3e}, against the momentum rule worst {:.3e} (bar 1e-12); ", worst_b, worst_rule);
    // (c) the edge: k_a = pi under the two lifts
    let mut worst_c = 0.0f64;
    let mut apart = f64::INFINITY;
    for a in 0..3 {
        let mut k = [PI / 4.0, -PI / 4.0 * 2.0, PI / 4.0 * 3.0];
        let mut m = [1i64, -2, 3];
        k[a] = PI;
        m[a] = 4;
        let lam = 0.05;
        let (bp, bm) = (plane_beat(16, m, a, lam, false, fault, c.th), plane_beat(16, m, a, lam, true, fault, c.th));
        let (rp, rm) = (mat_of_q(beat(true, scaled(k, a, lam))), mat_of_q(beat(true, scaled(with_minus_edge(k, a), a, lam))));
        worst_c = worst_c.max(m2diff(&bp, &rp)).max(m2diff(&bm, &rm));
        apart = apart.min(m2diff(&bp, &bm));
        read += 1;
        if m2diff(&bp, &rp) > 1e-12 || m2diff(&bm, &rm) > 1e-12 || m2diff(&bp, &bm) < 1e-6 {
            bad += 1;
        }
    }
    detail += &format!("(c) edge, each lift against its rule worst {:.3e} (bar 1e-12), the two lifts differ by at least {:.3e}", worst_c, apart);
    mk("G-LIFT", read, bad, detail)
}

fn gate_t1(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    for p in &c.pats {
        for a in 0..3 {
            for &e in &EPS3 {
                for &lam in &[e, -e] {
                    let (x, y) = (beat_driven(p.k, a, lam, fault), beat(true, scaled(p.k, a, lam)));
                    let d = (0..4).map(|i| (x[i] - y[i]).abs()).fold(0.0, f64::max);
                    worst = worst.max(d);
                    read += 1;
                    if d > 1e-15 {
                        bad += 1;
                    }
                }
            }
        }
    }
    mk("G-T1 driven beat is the rescale", read, bad, format!("worst component difference {:.3e} (bar 1e-15)", worst))
}

fn gate_wk(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let ps = packet_patterns(c);
    for (_, pi) in &ps {
        let p = &c.pats[*pi];
        for a in 0..3 {
            for &e in &EPS3 {
                for &lam in &[e, -e] {
                    let got = plane_beat(16, plane_idx(p), a, lam, false, fault, c.th);
                    let rule = mat_of_q(beat(true, scaled(p.k, a, lam)));
                    let d = m2diff(&got, &rule);
                    worst = worst.max(d);
                    read += 1;
                    if d > 1e-12 {
                        bad += 1;
                    }
                }
            }
        }
    }
    mk("G-WK walker beat is the momentum rule", read, bad, format!("{} patterns x 3 axes x 6 strengths, worst matrix difference {:.3e} (bar 1e-12)", ps.len(), worst))
}

fn gate_j(c: &Ctx, fault: Fault) -> Out {
    let items: Vec<(usize, usize, bool)> = c.pats.iter().enumerate().flat_map(|(i, p)| (0..3).flat_map(move |a| if p.edge[a] { vec![(i, a, false), (i, a, true)] } else { vec![(i, a, false)] })).collect();
    let rows = par_map(&items, c.th, |&(i, a, minus)| {
        let k = if minus { with_minus_edge(c.pats[i].k, a) } else { c.pats[i].k };
        let (c1, c2) = c1c2(k, a, fault);
        let (f1, f2) = c1c2_check(k, a, 0.0125, fault);
        let (g1, g2) = c1c2_check(k, a, 0.0125 / 2.0, fault);
        let (h1, h2) = c1c2_check(k, a, 0.0125 / 4.0, fault);
        let (r1, r2) = c1c2_check_rich3(k, a, 0.0125);
        (maxabs(c1, h1), maxabs(c2, h2), maxabs(c1, g1), maxabs(c1, f1), maxabs(c2, g2), maxabs(c2, f2), maxabs(c1, r1), maxabs(c2, r2))
    });
    let mut diag: Vec<usize> = (0..rows.len()).filter(|&i| rows[i].3 > 1e-5 || rows[i].5 > 2e-5).collect();
    diag.sort_by(|&x, &y| rows[y].3.partial_cmp(&rows[x].3).unwrap());
    for &i in diag.iter().take(8) {
        let (pi, a, minus) = items[i];
        println!("GJ-DIAG (rows over the bar at the old step h = 0.0125, shown for the record) m32={:?} axis {} lift {} k_a {:+.4}: c1 difference at h = 0.0125, 0.00625, 0.003125: {:.3e} {:.3e} {:.3e}; c2: {:.3e} {:.3e} {:.3e}", c.pats[pi].m32, a + 1, if minus { "-pi" } else { "+pi" }, c.pats[pi].k[a], rows[i].3, rows[i].2, rows[i].0, rows[i].5, rows[i].4, rows[i].1);
    }
    let w1 = rows.iter().map(|r| r.0).fold(0.0, f64::max);
    let w2 = rows.iter().map(|r| r.1).fold(0.0, f64::max);
    let bad = rows.iter().filter(|r| r.0 > 1e-5 || r.1 > 2e-5).count();
    println!("GJ-STEP all {} rows: the gate's step h = 0.003125 worst c1 {:.3e} c2 {:.3e} (bars 1e-5, 2e-5; rows over: {}); three-step Richardson at h = 0.0125 worst c1 {:.3e} c2 {:.3e} (rows over: {}); edge rows: |c5| estimate from the staked step = difference/(4 h^4) worst {:.1}", rows.len(), rows.iter().map(|r| r.0).fold(0.0, f64::max), rows.iter().map(|r| r.1).fold(0.0, f64::max), rows.iter().filter(|r| r.0 > 1e-5 || r.1 > 2e-5).count(), rows.iter().map(|r| r.6).fold(0.0, f64::max), rows.iter().map(|r| r.7).fold(0.0, f64::max), rows.iter().filter(|r| r.6 > 1e-5 || r.7 > 2e-5).count(), rows.iter().map(|r| r.3).fold(0.0, f64::max) / (4.0 * 0.0125f64.powi(4)));
    let ne_idx: Vec<usize> = (0..items.len()).filter(|&i| !c.pats[items[i].0].edge[items[i].1]).collect();
    let (ne1, ne2) = (ne_idx.iter().map(|&i| rows[i].0).fold(0.0, f64::max), ne_idx.iter().map(|&i| rows[i].1).fold(0.0, f64::max));
    let (ed1, ed2) = ((0..items.len()).filter(|i| !ne_idx.contains(i)).map(|i| rows[i].0).fold(0.0, f64::max), (0..items.len()).filter(|i| !ne_idx.contains(i)).map(|i| rows[i].1).fold(0.0, f64::max));
    let ed_bad = (0..items.len()).filter(|i| !ne_idx.contains(i) && (rows[*i].0 > 1e-5 || rows[*i].1 > 2e-5)).count();
    println!("GJ-SPLIT non-edge pairs {}: worst c1 {:.3e} c2 {:.3e}; edge rows {} (both lifts): worst c1 {:.3e} c2 {:.3e}, {} over the bar", ne_idx.len(), ne1, ne2, items.len() - ne_idx.len(), ed1, ed2, ed_bad);
    // the fifth and sixth order terms, printed after the gate: the change of the check with its step
    let (mut t5, mut t6) = (0.0f64, 0.0f64);
    for p in c.pats.iter().take(12) {
        for a in 0..3 {
            let (x, y) = truncation_estimate(p.k, a, 0.0125);
            t5 = t5.max(x);
            t6 = t6.max(y);
        }
    }
    mk("G-J closed form against finite differences", rows.len(), bad, format!("at h = 0.003125 (ruling 1): worst |c1 - check| {:.3e} (bar 1e-5), worst |c2 - check| {:.3e} (bar 2e-5); truncation estimates (change of the check on halving the step, 12 patterns) c1 {:.3e}, c2 {:.3e}", w1, w2, t5, t6))
}

fn eps_s_d(k: [f64; 3], a: usize, nc: usize, e: f64, p: Prof) -> [f64; 3] {
    adiabatic_disp(k, a, &schedule(p, nc, e, Fault::NONE))
}

fn gate_0(c: &Ctx, _fault: Fault) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let (mut worst_ad, mut worst_ex, mut worst_pm, mut worst_v) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    for p in &c.pats {
        for a in 0..3 {
            let (v0, v) = (v_of(p.k, Fault::NONE), v_driven(p.k, a, 0.0, Fault::NONE));
            let bits = (0..3).all(|i| v0[i].to_bits() == v[i].to_bits());
            read += 1;
            if !bits {
                bad += 1;
            }
            for prof in [Prof::S, Prof::R(PSI)] {
                let nc = 64;
                let lam = schedule(prof, nc, 0.0, Fault::NONE);
                let ad = adiabatic_disp(p.k, a, &lam);
                let ex = exact_run(p.k, a, &lam, 0.0, 0.0, Fault::NONE);
                let v0 = v_of(p.k, Fault::NONE);
                let dx = [0, 1, 2].map(|b| ex.d_tot[b] - 3.0 * nc as f64 * v0[b]);
                worst_ad = worst_ad.max(norm3(ad));
                worst_ex = worst_ex.max(norm3(dx));
                worst_pm = worst_pm.max(ex.p_minus);
                worst_v = worst_v.max(0.0);
                read += 1;
                if norm3(ad) > 1e-20 || norm3(dx) > g0_bar() || ex.p_minus > 1e-24 {
                    bad += 1;
                }
            }
        }
    }
    mk("G-0 eps = 0", read, bad, format!("v(k;0) = v(k) bit for bit; adiabatic D {:.3e} (bar 1e-20); exact D {:.3e} (the product's rounding, derived bar {:.3e} = flops per beat x 64 beats x 2^-53 x max |3 N v|, see the notes); leakage {:.3e} (bar 1e-24)", worst_ad, worst_ex, g0_bar(), worst_pm))
}

fn gate_s1(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let (mut worst_sum, mut worst_odd, mut worst_ladder) = (0.0f64, 0.0f64, 0.0f64);
    for &nc in &NCS {
        for prof in [Prof::S, Prof::R(PSI)] {
            let s: f64 = profile(prof, nc, fault).iter().sum();
            worst_sum = worst_sum.max(s.abs());
            read += 1;
            if s.abs() > 1e-13 {
                bad += 1;
            }
        }
    }
    let nc = 64;
    for p in &c.pats {
        for a in 0..3 {
            for &e in &EPS3 {
                let (dp, dm) = (adiabatic_disp(p.k, a, &schedule(Prof::S, nc, e, fault)), adiabatic_disp(p.k, a, &schedule(Prof::S, nc, -e, fault)));
                let odd = maxabs(dp, dm);
                worst_odd = worst_odd.max(odd);
                read += 1;
                if odd > 1e-12 {
                    bad += 1;
                }
            }
            // D_S/eps^2 at the three eps against the printed next term: B is the empirical eps^2 coefficient of D/eps^2 from the two smallest eps
            let a_of = |e: f64| {
                let d = eps_s_d(p.k, a, nc, e, Prof::S);
                [d[0] / (e * e), d[1] / (e * e), d[2] / (e * e)]
            };
            let (a1, a2, a3) = (a_of(EPS3[0]), a_of(EPS3[1]), a_of(EPS3[2]));
            for b in 0..3 {
                let bco = (a2[b] - a1[b]) / (EPS3[1].powi(2) - EPS3[0].powi(2));
                let bar = 1.5 * EPS3[2].powi(2) * bco.abs() + 1e-9 * (1.0 + a1[b].abs());
                let dev = (a3[b] - a1[b]).abs();
                worst_ladder = worst_ladder.max(if bar > 0.0 { dev / bar } else { 0.0 });
                read += 1;
                if dev > bar {
                    bad += 1;
                }
            }
        }
    }
    mk("G-S1 swing", read, bad, format!("sum c_t worst {:.3e} (bar 1e-13); D(S,eps) - D(S,-eps) worst {:.3e} (bar 1e-12); D_S/eps^2 ladder deviation over its allowance (1.5 eps^2 |B|) worst {:.3}", worst_sum, worst_odd, worst_ladder))
}

fn gate_rt(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    let (mut w_rev, mut w_par, mut w_ratio) = (0.0f64, 0.0f64, 0.0f64);
    let nc = 64;
    for p in &c.pats {
        for a in 0..3 {
            let e = 0.05;
            let d1 = adiabatic_disp(p.k, a, &schedule(Prof::R(PSI), nc, e, Fault::NONE));
            let d2 = adiabatic_disp(p.k, a, &schedule_rev(PSI, nc, e, fault));
            w_rev = w_rev.max(maxabs(d1, d2));
            read += 1;
            if maxabs(d1, d2) > 1e-13 {
                bad += 1;
            }
            let (dm, dp) = (adiabatic_disp(p.k, a, &schedule(Prof::R(PSI), nc, -e, Fault::NONE)), d1);
            let ev = [0, 1, 2].map(|b| 0.5 * (dp[b] + dm[b]));
            let od = [0, 1, 2].map(|b| 0.5 * (dp[b] - dm[b]));
            // even part of D(-eps) is the same, odd part flips sign
            let ev2 = [0, 1, 2].map(|b| 0.5 * (dm[b] + dp[b]));
            let od2 = [0, 1, 2].map(|b| 0.5 * (dm[b] - dp[b]));
            let par = maxabs(ev, ev2).max((0..3).map(|b| (od[b] + od2[b]).abs()).fold(0.0, f64::max));
            w_par = w_par.max(par);
            read += 1;
            if par > 1e-12 {
                bad += 1;
            }
            // D_R / D_S = 5/9 on the eps^2 coefficient: the even part at the two smallest eps, Richardson in eps^2
            let coef = |prof_p: Prof, prof_m: Prof| {
                let at = |e: f64| {
                    let p_ = adiabatic_disp(p.k, a, &schedule(prof_p, nc, e, Fault::NONE));
                    let m_ = adiabatic_disp(p.k, a, &schedule(prof_m, nc, -e, Fault::NONE));
                    [0, 1, 2].map(|b| 0.5 * (p_[b] + m_[b]) / (e * e))
                };
                let (x1, x2) = (at(EPS3[0]), at(EPS3[1]));
                [0, 1, 2].map(|b| (4.0 * x1[b] - x2[b]) / 3.0)
            };
            let (ar, as_) = (coef(Prof::R(PSI), Prof::R(PSI)), coef(Prof::S, Prof::S));
            let sc = norm3(as_);
            if sc > 1e-6 {
                let dev = norm3([ar[0] - 5.0 / 9.0 * as_[0], ar[1] - 5.0 / 9.0 * as_[1], ar[2] - 5.0 / 9.0 * as_[2]]) / sc;
                w_ratio = w_ratio.max(dev);
                read += 1;
                if dev > 1e-3 {
                    bad += 1;
                }
            }
        }
    }
    mk("G-RT ratchet", read, bad, format!("D(R,psi) - D(R,-psi) adiabatic worst {:.3e} (bar 1e-13); even/odd parts under eps -> -eps worst {:.3e} (bar 1e-12); D_R/D_S - 5/9 at eps^2, worst relative {:.3e} (bar 1e-3)", w_rev, w_par, w_ratio))
}

fn gate_orb(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad, mut worst, mut worst_tau) = (0usize, 0usize, 0.0f64, 0.0f64);
    let sig = |k: [f64; 3]| if fault.is(9) { [k[1], k[2], k[0]] } else { [k[2], k[0], k[1]] };
    for o in &c.orbs {
        for &m in &o.members {
            let k = c.pats[m].k;
            let sk = sig(k);
            let (v, vs) = (v_of(k, Fault::NONE), v_of(sk, Fault::NONE));
            let mut d = 0.0f64;
            for i in 0..3 {
                d = d.max((vs[i] - v[(i + 2) % 3]).abs());
            }
            let mut tau = [0.0f64; 2];
            for a in 0..3 {
                let (c1, c2) = c1c2(k, a, Fault::NONE);
                let (s1, s2) = c1c2(sk, (a + 1) % 3, Fault::NONE);
                for i in 0..3 {
                    d = d.max((s1[i] - c1[(i + 2) % 3]).abs()).max((s2[i] - c2[(i + 2) % 3]).abs());
                }
                tau[0] += c1[a];
                tau[1] += s1[(a + 1) % 3];
            }
            worst = worst.max(d);
            worst_tau = worst_tau.max((tau[0] - tau[1]).abs());
            read += 1;
            if d > 1e-12 || (tau[0] - tau[1]).abs() > 1e-12 {
                bad += 1;
            }
        }
    }
    mk("G-ORB cyclic covariance", read, bad, format!("v, c1, c2 under sigma worst {:.3e} (bar 1e-12); tau worst {:.3e}", worst, worst_tau))
}

fn gate_sum(c: &Ctx, _fault: Fault) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    for p in &c.pats {
        let j = omega_jets(p.k);
        let v = v_of(p.k, Fault::NONE);
        let mut s = [0.0f64; 3];
        for a in 0..3 {
            let (c1, _) = c1c2(p.k, a, Fault::NONE);
            for b in 0..3 {
                s[b] += c1[b];
            }
        }
        let mut r = [0.0f64; 3];
        for b in 0..3 {
            r[b] = v[b] + (0..3).map(|a| p.k[a] * j.d2[a][b] / 3.0).sum::<f64>();
        }
        worst = worst.max(maxabs(s, r));
        read += 1;
        if maxabs(s, r) > 1e-12 {
            bad += 1;
        }
    }
    mk("G-SUM isotropic rescale", read, bad, format!("worst |sum_a c1^a - v - (k.grad) v| {:.3e} (bar 1e-12)", worst))
}

fn gate_lim(c: &Ctx, _fault: Fault) -> Out {
    let l = 32usize;
    let idx: Vec<usize> = (0..l * l * l).collect();
    let rows = par_map(&idx, c.th, |&i| {
        let k = lift(mode_k(i, l));
        let mut worst_drv = [0.0f64; 3];
        let mut worst_oth = 0.0f64;
        let mut cone = 0usize;
        for a in 0..3 {
            for &e in &EPS3 {
                let q = beat_driven(k, a, e, Fault::NONE);
                if (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt() < CONE_BAR {
                    cone += 1;
                    continue;
                }
                let v = v_fd_driven(k, a, e, 1e-6, Fault::NONE);
                for b in 0..3 {
                    if b == a {
                        worst_drv[a] = worst_drv[a].max(v[b].abs() / (1.0 + e));
                    } else {
                        worst_oth = worst_oth.max(v[b].abs());
                    }
                }
            }
        }
        (worst_drv, worst_oth, cone)
    });
    let drv = rows.iter().map(|r| r.0.iter().cloned().fold(0.0, f64::max)).fold(0.0, f64::max);
    let oth = rows.iter().map(|r| r.1).fold(0.0, f64::max);
    let cone: usize = rows.iter().map(|r| r.2).sum();
    let (mut bad, mut read) = ((drv > 1.0 + 1e-6 || oth > 1.0 + 1e-6) as usize, rows.len());
    let mut cl = 0.0f64;
    for a in 0..3 {
        for &e in &EPS3 {
            let k = {
                let mut k = [0.0; 3];
                k[a] = 0.3;
                k
            };
            let v = v_driven(k, a, e, Fault::NONE);
            cl = cl.max((v[a] - (1.0 + e)).abs());
            read += 1;
            if (v[a] - (1.0 + e)).abs() > 1e-12 {
                bad += 1;
            }
        }
    }
    mk("G-LIM speed limit", read, bad, format!("{} modes of the 32-lattice, 3 axes, 3 strengths ({} cone cases skipped): largest |v_a|/(1+eps) on the driven axis {:.9} (bar 1 + 1e-6), largest |v_b| on the others {:.9} (bar 1 + 1e-6); at k = (0.3, 0, 0) the driven-axis speed differs from 1 + eps by {:.3e} (bar 1e-12, closed form: the finite difference rounds at 2e-11, see notes)", rows.len(), cone, drv, oth, cl))
}

fn gate_c3a(c: &Ctx, _fault: Fault) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    // the held patterns, then the reference pattern of C-L (k = (0.3, 0, 0): axes 2 and 3 have k_a = 0). The held set has no pattern with a
    // zero component (every held m32 is a multiple of 4 and none is 0), so the held read is empty by itself: reading taken, see the notes.
    let mut ks: Vec<[f64; 3]> = c.pats.iter().map(|p| p.k).collect();
    let n_held = ks.len();
    ks.push([0.3, 0.0, 0.0]);
    let mut held_read = 0usize;
    for (ki, k) in ks.iter().enumerate() {
        for a in 0..3 {
            if k[a] != 0.0 {
                continue;
            }
            let (c1, c2) = c1c2(*k, a, Fault::NONE);
            let mut d = norm3(c2).max((0..3).filter(|&b| b != a).map(|b| c1[b].abs()).fold(0.0, f64::max));
            let v0 = v_of(*k, Fault::NONE);
            for &e in &EPS3 {
                for &lam in &[e, -e] {
                    let v = v_driven(*k, a, lam, Fault::NONE);
                    let mut want = v0;
                    want[a] *= 1.0 + lam;
                    d = d.max(maxabs(v, want));
                }
            }
            worst = worst.max(d);
            read += 1;
            if ki < n_held {
                held_read += 1;
            }
            if d > 1e-12 {
                bad += 1;
            }
        }
    }
    mk("G-C3a", read, bad, format!("pairs with k_a = 0: {} among the held patterns, {} on the reference pattern k = (0.3, 0, 0); worst {:.3e} (bar 1e-12)", held_read, read - held_read, worst))
}

fn gate_fl(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad) = (0usize, 0usize);
    // the flavour drive moves the shares at the held places
    let chi = chi_axis();
    let places: Vec<f64> = (1..=14).map(|p| p as f64).collect();
    let ts = [256usize, 512];
    let mut zmax = 0.0f64;
    for (_, pi) in packet_patterns(c).iter().take(3) {
        let hk = {
            let m = c.pats[*pi].m32;
            mode_k(m[0] * 1024 + m[1] * 32 + m[2], 32)
        };
        let base = held_charge::lattice_f(&[hk], &places, &ts, NO_DRIVE, chi, c.th, held_charge::Plant::None);
        for a in 0..3 {
            let axes = [a == 0, a == 1, a == 2];
            let z = held_charge::zfit_lattice_modes(&[hk], &places, 0.05, axes, &base, &ts, c.th, held_charge::Plant::None);
            zmax = zmax.max(z.iter().map(|&x| held_charge::zlen(x)).fold(0.0, f64::max));
        }
    }
    read += 1;
    if !(zmax > 1e-4) {
        bad += 1;
    }
    // the walker ignores it
    let n = 16usize;
    let fd = FlavourDrive { eps: 0.05, axes: [true, false, false] };
    let (mut w0, mut w1) = (Walker::new_delta(n, c.th, fault), Walker::new_delta(n, c.th, fault));
    for _ in 0..2 {
        w0.beat(None, None, false);
        w1.beat(None, Some(&fd), false);
    }
    let same = w0.cells.iter().zip(w1.cells.iter()).all(|(a, b)| a.to_bits() == b.to_bits());
    read += 1;
    if !same {
        bad += 1;
    }
    mk("G-FL flavour drive moves no velocity", read, bad, format!("largest share response |z| over 3 patterns and 3 axes {:.6} (bar > 1e-4; DIAL-2's z = 0.001764 at the words); walker with the flavour drive argument present gives the same bit patterns: {}", zmax, same))
}

fn gate_lips(_c: &Ctx, fault: Fault) -> Out {
    let n = 1_000_000;
    let r = lipschitz_check(n, 20261204, fault);
    mk("G-LIPS Lipschitz", n, (r > 1.0 + 1e-12) as usize, format!("largest |omega(k + d e_a) - omega(k)|/(3|d|) {:.12} over 1e6 draws (bar 1 + 1e-12; fault 22 compares with |d|)", r))
}

/// The packet runs of G-K, G-DRESS, G-WRAP, G-PKT0 (one set of runs, read by four gates).
struct PktSet {
    k: Out,
    dress: Out,
    wrap: Out,
    pkt0: Out,
}

fn packet_gates(c: &Ctx, fault: Fault, only: &str) -> PktSet {
    let pats = packet_patterns(c);
    let (l, sk, st) = sizing(c, 192.0);
    let rule = box_for(c.l1, 192.0).0;
    let (mut kread, mut kbad, mut kworst) = (0usize, 0usize, 0.0f64);
    let (mut dread, mut dbad, mut dworst) = (0usize, 0usize, 0.0f64);
    let (mut wread, mut wbad, mut wworst) = (0usize, 0usize, 0.0f64);
    let (mut pread, mut pbad, mut pworst, mut nworst) = (0usize, 0usize, 0.0f64, 0.0f64);
    let a = 0usize;
    for (_, pi) in pats.iter().take(1) {
        if only == "all" || only == "k" || only == "dress" || only == "wrap" {
            let runs: Vec<(&str, f64)> = if fault == Fault::NONE { vec![("H", 0.0125), ("H", 0.025), ("H", 0.05), ("S", 0.0125), ("S", 0.025), ("S", 0.05), ("R", 0.0125), ("R", 0.025), ("R", 0.05)] } else { vec![("H", 0.05)] };
            for (kind, e) in runs {
                let prof = match kind {
                    "H" => Prof::H,
                    "S" => Prof::S,
                    _ => Prof::R(PSI),
                };
                let lam = schedule(prof, 64, e, Fault::NONE);
                let r = run_packet(&spec(c, *pi, a, lam, fault, None));
                println!("  run {} eps {} on axis 1: kdev {:.3e} dress {:.3e} wrap {:.3e} norm {:.15}", kind, e, r.kdev, r.dress_p_minus, r.wrap_max, r.norm1);
                kworst = kworst.max(r.kdev);
                dworst = dworst.max(r.dress_p_minus);
                wworst = wworst.max(r.wrap_max);
                kread += 1;
                dread += 1;
                wread += 1;
                if r.kdev > 1e-11 {
                    kbad += 1;
                }
                if r.dress_p_minus > 1e-15 {
                    dbad += 1;
                }
                if r.wrap_max > 1e-9 {
                    wbad += 1;
                }
            }
        }
    }
    if only == "all" || only == "pkt0" {
        for (_, pi) in pats.iter() {
            let sp = spec(c, *pi, a, vec![0.0; 64], fault, None);
            let r = run_packet(&sp);
            let sup = packet_support(sp.k0, sp.sigma_k, sp.l_cells);
            let mut want = [0.0f64; 3];
            for s in &sup {
                let v = v_of(s.k, Fault::NONE);
                for b in 0..3 {
                    want[b] += s.w * 3.0 * 64.0 * v[b];
                }
            }
            let d = maxabs(r.disp, want);
            pworst = pworst.max(d);
            nworst = nworst.max((r.norm1 - 1.0).abs());
            pread += 1;
            println!("  eps 0 pattern {:?}: centre displacement {} against 3 N sum w v {} difference {:.3e}; largest |k_a| of the support {:.4} (the zone ends at pi)", c.pats[*pi].m32, fmt3(r.disp), fmt3(want), d, r.max_ka);
            if d > 5e-7 || (r.norm1 - 1.0).abs() > 1e-12 || r.max_ka > PI {
                pbad += 1;
            }
        }
    }
    let box_ok = l == rule;
    let wdet = format!("box {} cells (the rule of section 7 gives {}; sigma_k {:.5}, sigma_tot {:.2}) {}; weight in the outer shell, worst over every beat read {:.3e} (bar 1e-9)", l, rule, sk, st, if box_ok { "is the rule's" } else { "is NOT the rule's" }, wworst);
    PktSet {
        k: mk("G-K momentum conserved", kread, kbad, format!("momentum weights after 64 beats, worst change {:.3e} (bar 1e-11), runs H, S, R at three strengths on axis 1", kworst)),
        dress: mk("G-DRESS", dread, dbad, format!("weight in the lower band of the driven beat at the start, worst {:.3e} (bar 1e-15)", dworst)),
        wrap: mk("G-WRAP", wread, wbad + (!box_ok) as usize, wdet),
        pkt0: mk("G-PKT0 undriven packet", pread, pbad, format!("centre displacement against +3 N_c sum w v, worst {:.3e} (bar 5e-7); norm - 1 worst {:.3e} (bar 1e-12)", pworst, nworst)),
    }
}

/// G-TB (amendment): the walker's weight in the other band after a sudden turn-on against the mode rule, `5e-7` (section 7's packet bar,
/// read as absolute on the weight; notes). TB3's velocities are read here too.
fn gate_tb(c: &Ctx, fault: Fault) -> Out {
    let (mut read, mut bad, mut worst) = (0usize, 0usize, 0.0f64);
    let l_cells = 64usize;
    let sk = 2.0 * PI / l_cells as f64;
    let ps: Vec<usize> = (0..c.pats.len()).filter(|&i| !edge_any(&c.pats[i]) && c.pats[i].j.iter().all(|j| j.abs() <= 2) && c.pats[i].k.iter().any(|&x| x != 0.0)).take(2).collect();
    for &pi in &ps {
        for a in 0..3 {
            for &e in &EPS3 {
                let (w, m) = tb_packet(c.pats[pi].k, a, e, sk, l_cells, c.th, fault);
                let d = (w - m).abs();
                worst = worst.max(d);
                read += 1;
                if d > 5e-7 {
                    bad += 1;
                }
                // TB3: the reflected part's velocity against minus the transmitted part's
                let vt = band_velocity(c.pats[pi].k, a, e, true);
                let vr = band_velocity(c.pats[pi].k, a, e, fault.is(118));
                let d3 = maxabs(vr, [-vt[0], -vt[1], -vt[2]]);
                read += 1;
                if d3 > 1e-9 {
                    bad += 1;
                }
            }
        }
    }
    mk("G-TB time boundary", read, bad, format!("{} patterns x 3 axes x 3 strengths, walker against mode rule worst {:.3e} (bar 5e-7), packet box {} cells, sigma_k {:.4}; reflected velocity against minus the transmitted one (bar 1e-9)", ps.len(), worst, l_cells, sk))
}

fn all_gate_names() -> Vec<&'static str> {
    vec!["a", "x", "v", "w3", "lift", "t1", "wk", "j", "0", "k", "s1", "rt", "orb", "sum", "lim", "c3a", "fl", "dress", "wrap", "pkt0", "lips", "tb"]
}

fn run_gate(name: &str, c: &Ctx, fault: Fault) -> Vec<Out> {
    match name {
        "a" => vec![gate_a(c, fault)],
        "x" => vec![gate_x(c, fault)],
        "v" => vec![gate_v(c, fault)],
        "w3" => vec![gate_w3(c, fault)],
        "lift" => vec![gate_lift(c, fault)],
        "t1" => vec![gate_t1(c, fault)],
        "wk" => vec![gate_wk(c, fault)],
        "j" => vec![gate_j(c, fault)],
        "0" => vec![gate_0(c, fault)],
        "s1" => vec![gate_s1(c, fault)],
        "rt" => vec![gate_rt(c, fault)],
        "orb" => vec![gate_orb(c, fault)],
        "sum" => vec![gate_sum(c, fault)],
        "lim" => vec![gate_lim(c, fault)],
        "c3a" => vec![gate_c3a(c, fault)],
        "fl" => vec![gate_fl(c, fault)],
        "lips" => vec![gate_lips(c, fault)],
        "tb" => vec![gate_tb(c, fault)],
        "k" | "dress" | "wrap" | "pkt0" => {
            let s = packet_gates(c, fault, name);
            vec![match name {
                "k" => s.k,
                "dress" => s.dress,
                "wrap" => s.wrap,
                _ => s.pkt0,
            }]
        }
        _ => vec![],
    }
}

fn print_out(o: &Out) {
    println!("GATE {} {}: {}", o.name, ok_str(o.ok), o.detail);
}

/// The gates of one set (ruling 1, item 7): "modes" needs no packet box; "packet" is G-WRAP, G-PKT0, G-K, G-DRESS and G-W3 on the walker; "all" is both.
/// Returns the names of the red ones.
fn is_packet_gate(g: &str) -> bool {
    matches!(g, "k" | "dress" | "wrap" | "pkt0" | "w3")
}

fn all_gates(c: &Ctx, set: &str) -> Vec<&'static str> {
    let mut red = Vec::new();
    let mut n = 0usize;
    println!("GATE SET {}", set);
    for g in all_gate_names() {
        if g == "k" || g == "dress" || g == "wrap" || g == "pkt0" {
            continue;
        }
        let in_packet = is_packet_gate(g);
        if (set == "modes" && in_packet) || (set == "packet" && !in_packet) {
            continue;
        }
        for o in run_gate(g, c, Fault::NONE) {
            print_out(&o);
            n += 1;
            if !o.ok {
                red.push(o.name);
            }
        }
    }
    if set != "modes" {
        let s = packet_gates(c, Fault::NONE, "all");
        for o in [&s.k, &s.dress, &s.wrap, &s.pkt0] {
            print_out(o);
            n += 1;
            if !o.ok {
                red.push(o.name);
            }
        }
    }
    if red.is_empty() {
        println!("BRANCH gates (set {}): all {} gates green", set, n);
    } else {
        println!("BRANCH gates (set {}): B0, instrument fault, red: {}", set, red.join("; "));
    }
    red
}

// ------------------------------------------------------------------------------------------------------------------------------
// Part B and the reads (sections 4, 6)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy)]
struct Pair {
    pi: usize,
    a: usize,
    minus: bool,
    edge: bool,
}

fn pair_k(c: &Ctx, p: &Pair) -> [f64; 3] {
    let k = c.pats[p.pi].k;
    if p.minus {
        with_minus_edge(k, p.a)
    } else {
        k
    }
}

/// One (profile, N_c, eps) cell of the table. `p`: at `+eps`, `m`: at `-eps`; `r`: the time reverse `psi -> -psi` (ratchet only).
#[derive(Clone, Copy, Default)]
struct DSet {
    ad_p: [f64; 3],
    ad_m: [f64; 3],
    ex_p: [f64; 3],
    ex_m: [f64; 3],
    exr_p: [f64; 3],
    exr_m: [f64; 3],
    pm: f64,
    omega0: f64,
    w: f64,
    debar: f64,
}

#[derive(Clone)]
struct PairRes {
    c1: [f64; 3],
    c2: [f64; 3],
    v0: [f64; 3],
    ka_haa: f64,
    vdev: f64,
    /// `[prof][nc][eps]`, prof 0 = S, 1 = R
    d: Vec<DSet>,
    /// steady shift `Delta e` and its second-order form, per eps
    de: [f64; 3],
    de2: [f64; 3],
    /// ramp work `W_ramp` at tau = 64, 256, per eps
    wramp: [[f64; 2]; 3],
    /// sudden turn-on: `p_-` per eps and the mean velocity over a 6-beat window `(1 - 2 p_-) v_+(eps)` (norm)
    sudden: [f64; 3],
    mean6: [f64; 3],
    /// `s(h)/h` of the held condition at each held place
    dsin: Vec<f64>,
}

fn di(prof: usize, nci: usize, ei: usize) -> usize {
    (prof * 3 + nci) * 3 + ei
}

fn pair_res(k: [f64; 3], a: usize, places: &[usize], rest: bool) -> PairRes {
    let (c1, c2) = c1c2(k, a, Fault::NONE);
    let j = omega_jets(k);
    let v0 = v_of(k, Fault::NONE);
    let om0 = omega_of(beat(true, k));
    let mut vdev = 0.0f64;
    let (mut de, mut de2, mut sudden, mut mean6) = ([0.0; 3], [0.0; 3], [0.0; 3], [0.0; 3]);
    let mut wramp = [[0.0f64; 2]; 3];
    for (ei, &e) in EPS3.iter().enumerate() {
        let v = v_driven(k, a, e, Fault::NONE);
        let dv = [0, 1, 2].map(|b| (v[b] - v0[b]) / e - (c1[b] + e * c2[b]));
        vdev = vdev.max(norm3(dv));
        let oe = omega_of(beat_driven(k, a, e, Fault::NONE));
        de[ei] = oe - om0;
        de2[ei] = e * k[a] * j.d1[a] + 0.5 * e * e * k[a] * k[a] * j.d2[a][a];
        sudden[ei] = r_k(k, a, e, 0, Fault::NONE);
        mean6[ei] = (1.0 - 2.0 * sudden[ei]) * norm3(v);
        if rest {
            for (ti, &tau) in [64usize, 256].iter().enumerate() {
                let ex = exact_run(k, a, &ramp(e, tau), 0.0, e, Fault::NONE);
                wramp[ei][ti] = de[ei] - 2.0 * oe * ex.p_minus;
            }
        }
    }
    let mut d = vec![DSet::default(); 18];
    if rest {
        for prof in 0..2usize {
            for (nci, &nc) in NCS.iter().enumerate() {
                for (ei, &e) in EPS3.iter().enumerate() {
                    let p_of = |s: f64| if prof == 0 { Prof::S } else { Prof::R(s) };
                    let (lp, lm) = (schedule(p_of(PSI), nc, e, Fault::NONE), schedule(p_of(PSI), nc, -e, Fault::NONE));
                    let run = |lam: &[f64]| -> ([f64; 3], f64) {
                        let ex = exact_run(k, a, lam, lam[0], lam[0], Fault::NONE);
                        ([0, 1, 2].map(|b| ex.d_tot[b] - 3.0 * nc as f64 * v0[b]), ex.p_minus)
                    };
                    let mut s = DSet::default();
                    s.ad_p = adiabatic_disp(k, a, &lp);
                    s.ad_m = adiabatic_disp(k, a, &lm);
                    let (xp, pp) = run(&lp);
                    s.ex_p = xp;
                    s.pm = pp;
                    s.ex_m = run(&lm).0;
                    if prof == 1 {
                        s.exr_p = run(&schedule_rev(PSI, nc, e, Fault::NONE)).0;
                        s.exr_m = run(&schedule_rev(PSI, nc, -e, Fault::NONE)).0;
                    }
                    s.omega0 = omega_of(beat_driven(k, a, lp[0], Fault::NONE));
                    s.w = -2.0 * s.omega0 * s.pm;
                    s.debar = lp.iter().map(|&l| omega_of(beat_driven(k, a, l, Fault::NONE)) - om0).sum::<f64>() / nc as f64;
                    d[di(prof, nci, ei)] = s;
                }
            }
        }
    }
    let nvec = [1.0 / 3.0f64.sqrt(); 3];
    let h = 1e-6;
    let dsin = places
        .iter()
        .map(|&pl| match sin_theta(beat_from(scaled(k, a, h), pl as f64), nvec) {
            Some(s) => s / h,
            None => f64::NAN,
        })
        .collect();
    PairRes { c1, c2, v0, ka_haa: k[a] * j.d2[a][a] / 3.0, vdev, d, de, de2, wramp, sudden, mean6, dsin }
}

fn sub_v(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    sub3(a, b)
}
fn half_sum(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [0, 1, 2].map(|i| 0.5 * (a[i] + b[i]))
}
fn half_diff(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [0, 1, 2].map(|i| 0.5 * (a[i] - b[i]))
}

fn max_min_med(v: &[f64]) -> (f64, f64, f64) {
    if v.is_empty() {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    (v.iter().cloned().fold(f64::NEG_INFINITY, f64::max), v.iter().cloned().fold(f64::INFINITY, f64::min), median(v))
}

fn modes(c: &Ctx) {
    let mut pairs: Vec<Pair> = Vec::new();
    for (pi, p) in c.pats.iter().enumerate() {
        for a in 0..3 {
            pairs.push(Pair { pi, a, minus: false, edge: p.edge[a] });
            if p.edge[a] {
                pairs.push(Pair { pi, a, minus: true, edge: true });
            }
        }
    }
    let res: Vec<PairRes> = par_map(&pairs, c.th, |p| pair_res(pair_k(c, p), p.a, &c.pats[p.pi].places, true));
    let at = |pi: usize, a: usize| -> usize { pairs.iter().position(|p| p.pi == pi && p.a == a && !p.minus).unwrap() };
    let non_edge: Vec<usize> = (0..pairs.len()).filter(|&i| !pairs[i].edge).collect();
    let (l1, l2) = (c.l1, c.l2);
    println!("MODES {} patterns, {} (pattern, axis) pairs of which {} are edge pairs (read under both lifts, {} rows in all)", c.pats.len(), c.pats.len() * 3, c.pats.iter().map(|p| p.edge.iter().filter(|&&e| e).count()).sum::<usize>(), pairs.len());
    // ---- Part B table, reads (a)
    for (i, p) in pairs.iter().enumerate() {
        let (pt, r) = (&c.pats[p.pi], &res[i]);
        let (ca, cperp) = along_perp(r.c1, p.a);
        let vn = norm3(r.v0);
        let speed_change = (0..3).map(|b| r.c1[b] * r.v0[b]).sum::<f64>() / vn;
        println!(
            "PAIR {} m32={:?} places={:?} period={} axis={} lift={} edge={} k={} |v|={:.6} c1={} c1_a={:+.9e} (v_a {:+.9e} + k_a H_aa {:+.9e}) c1_perp={:.9e} c1.vhat={:+.9e} c2={} |c2|/|c1|={:.6} linear_quadratic_dev={:.3e}",
            i, pt.m32, pt.places, pt.period, p.a + 1, if p.minus { "-pi" } else { "+pi" }, p.edge, fmt3(pair_k(c, p)), vn, fmt3(r.c1), ca, r.v0[p.a], r.ka_haa, cperp, speed_change, fmt3(r.c2), norm3(r.c2) / norm3(r.c1).max(1e-300), r.vdev
        );
        println!("PAIR {} held condition d sin(theta_i)/d lambda at the held places: {:?}", i, r.dsin.iter().map(|x| format!("{:.6e}", x)).collect::<Vec<_>>());
        // (b) and (c)
        for prof in 0..2usize {
            for (nci, &nc) in NCS.iter().enumerate() {
                for (ei, &e) in EPS3.iter().enumerate() {
                    let s = &r.d[di(prof, nci, ei)];
                    let pn = if prof == 0 { "S" } else { "R" };
                    let (ad, ex) = (s.ad_p, s.ex_p);
                    let (ada, adp) = along_perp(ad, p.a);
                    let (exa, exp_) = along_perp(ex, p.a);
                    let odd_ad = half_diff(s.ad_p, s.ad_m);
                    let odd_ex = half_diff(s.ex_p, s.ex_m);
                    let mut line = format!(
                        "D {} pair {} prof {} nc {} eps {} adiabatic {} (|D| {:.6e}, along {:+.6e}, perp {:.6e}) exact {} (|D| {:.6e}, along {:+.6e}, perp {:.6e}) odd_ad {:.6e} odd_ex {:.6e} per_frame_ex {:.6e} cells/frame p_minus {:.6e} W {:+.6e} rad/beat W/omega0 {:+.6e} debar {:+.6e}",
                        pt.m32.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(","), i, pn, nc, e, fmt3(ad), norm3(ad), ada, adp, fmt3(ex), norm3(ex), exa, exp_, norm3(odd_ad), norm3(odd_ex), norm3(ex) / (3.0 * nc as f64), s.pm, s.w, -2.0 * s.pm, s.debar
                    );
                    if prof == 1 {
                        let (rev_even, rev_odd) = (half_sum(s.ex_p, s.exr_p), half_diff(s.ex_p, s.exr_p));
                        line += &format!(" rev_even {:.6e} rev_odd {:.6e}", norm3(rev_even), norm3(rev_odd));
                    }
                    println!("{}", line);
                }
            }
        }
        for (ei, &e) in EPS3.iter().enumerate() {
            println!("BOOKS pair {} eps {} Delta_e {:+.9e} (second order {:+.9e}) W_ramp tau=64 {:+.6e} tau=256 {:+.6e} sudden p_minus {:.6e} mean6 {:.9e}", i, e, r.de[ei], r.de2[ei], r.wramp[ei][0], r.wramp[ei][1], r.sudden[ei], r.mean6[ei]);
        }
    }
    for (pi, p) in c.pats.iter().enumerate() {
        let v = p.v;
        let mut nv = p.k.map(|x| -x);
        for x in nv.iter_mut() {
            if *x <= -PI {
                *x = PI;
            }
        }
        let vm = v_of(nv, Fault::NONE);
        println!("ODD pattern {} m32={:?} v(k) + v(-k) = {} (T6, time reversal)", pi, p.m32, fmt3([v[0] + vm[0], v[1] + vm[1], v[2] + vm[2]]));
    }
    println!("REPORT Lambda_1 = {:.9} (largest spectral norm of the driven Jacobian), Lambda_2 = {:.9} (largest |laplacian v|)", l1, l2);

    // ---- lines D, Z, SER
    let nz: Vec<usize> = non_edge.iter().cloned().filter(|&i| pair_k(c, &pairs[i])[pairs[i].a] != 0.0).collect();
    let f_cnt = nz.iter().filter(|&&i| along_perp(res[i].c1, pairs[i].a).1 > 1e-4).count();
    let f = f_cnt as f64 / nz.len().max(1) as f64;
    let d_br = if nz.is_empty() {
        "D-NOT-READ"
    } else if f_cnt == 0 {
        "D-ALONG"
    } else if f >= 0.9 {
        "D-GENERIC"
    } else {
        "D-SPECIAL"
    };
    if d_br == "D-SPECIAL" {
        for &i in &nz {
            if along_perp(res[i].c1, pairs[i].a).1 <= 1e-4 {
                println!("D-SPECIAL no transverse drift: pattern {} m32={:?} axis {} k={}", pairs[i].pi, c.pats[pairs[i].pi].m32, pairs[i].a + 1, fmt3(c.pats[pairs[i].pi].k));
            }
        }
    }
    println!("BRANCH D: {} (f = {}/{} = {:.4} of the non-edge pairs with k_a != 0 have |c1_perp| > 1e-4)", d_br, f_cnt, nz.len(), f);
    let sizes: Vec<(f64, usize)> = non_edge.iter().map(|&i| (norm3(res[i].c1), i)).collect();
    let mx = sizes.iter().cloned().fold((f64::NEG_INFINITY, 0), |a, b| if b.0 > a.0 { b } else { a });
    let mn = sizes.iter().cloned().fold((f64::INFINITY, 0), |a, b| if b.0 < a.0 { b } else { a });
    let z_br = if mx.0 > 3.0 {
        "Z-LARGER"
    } else if mx.0 < 0.5 {
        "Z-SMALLER"
    } else if mn.0 < 0.05 {
        "Z-STAKED"
    } else {
        "Z-FLOOR"
    };
    println!("BRANCH Z: {} (largest |c1| {:.6} at pair {} m32={:?} axis {}; smallest {:.6e} at pair {} m32={:?} axis {}; cells per frame per unit eps)", z_br, mx.0, mx.1, c.pats[pairs[mx.1].pi].m32, pairs[mx.1].a + 1, mn.0, mn.1, c.pats[pairs[mn.1].pi].m32, pairs[mn.1].a + 1);
    let ser_set: Vec<usize> = non_edge.iter().cloned().filter(|&i| norm3(res[i].c1) > 0.05).collect();
    let ser_ok = ser_set.iter().filter(|&&i| norm3(res[i].c2) / norm3(res[i].c1) < 2.0).count();
    let ser_f = ser_ok as f64 / ser_set.len().max(1) as f64;
    println!("BRANCH SER: {} ({}/{} = {:.4} of the non-edge pairs with |c1| > 0.05 have |c2|/|c1| < 2)", if !ser_set.is_empty() && ser_f >= 0.9 { "SER-FAST" } else { "SER-SLOW" }, ser_ok, ser_set.len(), ser_f);

    // ---- orbits: lines O, CH, CH2, (e), (f)
    let ne_orbs: Vec<usize> = (0..c.orbs.len()).filter(|&i| !c.orbs[i].edge).collect();
    let mut s_o = Vec::new();
    let mut taus = Vec::new();
    let mut c_o = Vec::new();
    for &oi in &ne_orbs {
        let o = &c.orbs[oi];
        let m0 = o.members[0];
        let norms: Vec<f64> = (0..3).map(|b| norm3(res[at(m0, b)].c1)).collect();
        let (mxx, mnn, mean) = (norms.iter().cloned().fold(0.0, f64::max), norms.iter().cloned().fold(f64::INFINITY, f64::min), norms.iter().sum::<f64>() / 3.0);
        let s = (mxx - mnn) / mean;
        let tau: f64 = (0..3).map(|a| res[at(m0, a)].c1[a]).sum();
        let co = o.members.iter().map(|&m| c.pats[m].charge).sum::<f64>() / o.members.len() as f64;
        s_o.push(s);
        taus.push(tau);
        c_o.push(co);
        let mean_c1: Vec<String> = (0..3).map(|a| fmt3([0, 1, 2].map(|b| o.members.iter().map(|&m| res[at(m, a)].c1[b]).sum::<f64>() / 3.0))).collect();
        println!("ORB {} members {:?} anisotropy s_O {:.6} tau {:+.9e} C_O {:.6} orbit-mean c1 per drive axis {}", oi, o.members.iter().map(|&m| c.pats[m].m32).collect::<Vec<_>>(), s, tau, co, mean_c1.join(" "));
    }
    let nd = s_o.iter().filter(|&&s| s > 0.1).count();
    let half = (ne_orbs.len() + 1) / 2;
    let o_br = if nd >= half && !ne_orbs.is_empty() {
        "O-DIFFER"
    } else if nd > 0 {
        "O-MIXED"
    } else {
        "O-ALIKE"
    };
    println!("BRANCH O: {} (n_d = {} of {} non-edge orbits have s_O > 0.1; threshold {})", o_br, nd, ne_orbs.len(), half);
    let corr = |name: &str, x: &[f64], y: &[f64]| -> &'static str {
        let (rp, rs) = (pearson(x, y), spearman(x, y));
        let rc = r_crit(x.len());
        let (np, ns) = (rp.abs() < rc, rs.abs() < rc);
        let br = if np && ns {
            "NONE"
        } else if !np && !ns && rp.signum() == rs.signum() {
            "LINKED"
        } else {
            "UNLISTED"
        };
        println!("CORR {} n {} pearson {:+.6} spearman {:+.6} r_crit {:.6}", name, x.len(), rp, rs, rc);
        br
    };
    let ch = corr("tau against C_O (non-edge orbits)", &taus, &c_o);
    println!("BRANCH CH: CH-{}", ch);
    let one: Vec<usize> = ne_orbs.iter().cloned().filter(|&oi| c.orbs[oi].one_place).collect();
    let (tau1, f1): (Vec<f64>, Vec<f64>) = one.iter().map(|&oi| (taus[ne_orbs.iter().position(|&x| x == oi).unwrap()], f_own(&c.pats, &c.orbs[oi]))).unzip();
    let ch2 = if one.len() >= 3 { corr("tau against F_O^own (one-place non-edge orbits)", &tau1, &f1) } else { "UNLISTED" };
    println!("BRANCH CH2: CH2-{} ({} one-place non-edge orbits)", ch2, one.len());
    // (f) per pattern against C_k, descriptive
    let (tp, cp): (Vec<f64>, Vec<f64>) = (0..c.pats.len()).filter(|&i| !edge_any(&c.pats[i])).map(|i| ((0..3).map(|a| res[at(i, a)].c1[a]).sum::<f64>(), c.pats[i].charge)).unzip();
    println!("CORR descriptive tau against C_k per pattern: n {} pearson {:+.6} spearman {:+.6}", tp.len(), pearson(&tp, &cp), spearman(&tp, &cp));

    // ---- lines NA, LK, RAT
    let m_of = |f: &dyn Fn(&PairRes, usize, usize) -> f64, nci: usize, ei: usize| -> (f64, usize) {
        let mut best = (0.0f64, 0usize);
        for &i in &non_edge {
            let v = f(&res[i], nci, ei);
            if v > best.0 {
                best = (v, i);
            }
        }
        best
    };
    let res_f = |r: &PairRes, nci: usize, ei: usize| -> f64 {
        let s = r.d[di(0, nci, ei)];
        let t = r.d[di(1, nci, ei)];
        norm3(sub_v(s.ex_p, s.ad_p)).max(norm3(sub_v(t.ex_p, t.ad_p)))
    };
    let rt_f = |r: &PairRes, nci: usize, ei: usize| -> f64 { norm3(half_diff(r.d[di(1, nci, ei)].ex_p, r.d[di(1, nci, ei)].exr_p)) };
    let mut ratios: Vec<(String, f64, usize)> = Vec::new();
    for (name, f) in [("M_res", &res_f as &dyn Fn(&PairRes, usize, usize) -> f64), ("M_rt", &rt_f as &dyn Fn(&PairRes, usize, usize) -> f64)] {
        let steps: [(String, (usize, usize), (usize, usize)); 4] = [("nc 64->128 at eps 0.05".to_string(), (1, 2), (0, 2)), ("nc 128->256 at eps 0.05".to_string(), (2, 2), (1, 2)), ("eps 0.05->0.025 at nc 64".to_string(), (0, 1), (0, 2)), ("eps 0.025->0.0125 at nc 64".to_string(), (0, 0), (0, 1))];
        for (label, num, den) in steps.iter() {
            let (a, ia) = m_of(f, num.0, num.1);
            let (b, _) = m_of(f, den.0, den.1);
            println!("NA {} {}: {:.6e} / {:.6e} = {:.6} (largest at pair {} m32={:?} axis {})", name, label, a, b, a / b, ia, c.pats[pairs[ia].pi].m32, pairs[ia].a + 1);
            ratios.push((format!("{} {}", name, label), a / b, ia));
        }
    }
    let na_br = if ratios.iter().all(|r| r.1 <= 0.75) {
        "NA-DECAYS"
    } else if ratios.iter().any(|r| r.1 > 0.95) {
        "NA-FLOOR"
    } else {
        "NA-MIXED"
    };
    if na_br == "NA-FLOOR" {
        for r in ratios.iter().filter(|r| r.1 > 0.95) {
            println!("NA-FLOOR {} ratio {:.6} pair {} m32={:?} axis {}", r.0, r.1, r.2, c.pats[pairs[r.2].pi].m32, pairs[r.2].a + 1);
        }
    }
    println!("BRANCH NA: {}", na_br);
    let pmax = |nci: usize, ei: usize| non_edge.iter().map(|&i| res[i].d[di(0, nci, ei)].pm).fold(0.0, f64::max);
    let (r_eps, r_nc) = (pmax(0, 2) / pmax(0, 1), pmax(0, 2) / pmax(1, 2));
    let pair_ratio_eps = non_edge.iter().filter(|&&i| res[i].d[di(0, 0, 1)].pm > 1e-30).map(|&i| res[i].d[di(0, 0, 2)].pm / res[i].d[di(0, 0, 1)].pm).fold(0.0, f64::max);
    let pair_ratio_nc = non_edge.iter().filter(|&&i| res[i].d[di(0, 1, 2)].pm > 1e-30).map(|&i| res[i].d[di(0, 0, 2)].pm / res[i].d[di(0, 1, 2)].pm).fold(0.0, f64::max);
    println!("LK ratio of the largest p_minus: eps 0.05 over 0.025 at nc 64 = {:.6}; nc 64 over 128 at eps 0.05 = {:.6} (largest per-pair ratios, printed, not branched: {:.6}, {:.6})", r_eps, r_nc, pair_ratio_eps, pair_ratio_nc);
    println!("BRANCH LK: {}", if (3.2..=4.8).contains(&r_eps) && (2.5..=6.0).contains(&r_nc) { "LK-QUAD" } else { "LK-OTHER" });
    let rs: Vec<usize> = non_edge.iter().cloned().filter(|&i| norm3(half_sum(res[i].d[di(1, 2, 2)].ex_p, res[i].d[di(1, 2, 2)].exr_p)) > 1e-3).collect();
    let small = rs.iter().filter(|&&i| {
        let s = &res[i].d[di(1, 2, 2)];
        norm3(half_diff(s.ex_p, s.exr_p)) / norm3(half_sum(s.ex_p, s.exr_p)) < 0.1
    }).count();
    let sf = small as f64 / rs.len().max(1) as f64;
    let rat_ok = !rs.is_empty() && sf >= 0.9;
    if !rat_ok {
        for &i in &rs {
            let s = &res[i].d[di(1, 2, 2)];
            if norm3(half_diff(s.ex_p, s.exr_p)) / norm3(half_sum(s.ex_p, s.exr_p)) >= 0.1 {
                println!("RAT-LARGE reversal-odd part large: pair {} m32={:?} axis {} k={}", i, c.pats[pairs[i].pi].m32, pairs[i].a + 1, fmt3(c.pats[pairs[i].pi].k));
            }
        }
    }
    println!("BRANCH RAT: {} ({}/{} of the non-edge pairs with |D_rev-even| > 1e-3 cells have |D_rev-odd|/|D_rev-even| < 0.1 at eps 0.05, nc 256)", if rat_ok { "RAT-SMALL" } else { "RAT-LARGE" }, small, rs.len());

    // ---- VALUES
    println!("VALUES (section 14; non-edge pairs; edge pairs are printed under both lifts above)");
    let c1a: Vec<(f64, usize)> = non_edge.iter().map(|&i| (res[i].c1[pairs[i].a].abs(), i)).collect();
    let fast = c1a.iter().cloned().fold((0.0, 0), |a, b| if b.0 > a.0 { b } else { a });
    let slow = c1a.iter().cloned().fold((f64::INFINITY, 0), |a, b| if b.0 < a.0 { b } else { a });
    for (nm, (v, i)) in [("fastest", fast), ("slowest", slow)] {
        let r = &res[i];
        println!("VALUES (i) {} |c1_a| = {:.9} cells per frame per unit lambda (= {:.9} of light's speed per unit lambda) at m32={:?} axis {}: c1_a = {:+.9} = v_a {:+.9} (rescale part) + k_a H_aa {:+.9} (dispersion part)", nm, v, v, c.pats[pairs[i].pi].m32, pairs[i].a + 1, r.c1[pairs[i].a], r.v0[pairs[i].a], r.ka_haa);
    }
    let sets: Vec<(String, Vec<usize>)> = (0..4).map(|a| (if a < 3 { format!("axis {}", a + 1) } else { "all axes".to_string() }, non_edge.iter().cloned().filter(|&i| a == 3 || pairs[i].a == a).collect())).collect();
    for prof in 0..2usize {
        for (nci, &nc) in NCS.iter().enumerate() {
            for (ei, &e) in EPS3.iter().enumerate() {
                for (sn, set) in &sets {
                    for (kind, getp, getm) in [("adiabatic", 0usize, 0usize), ("exact", 1, 1)] {
                        let _ = (getp, getm);
                        let tot: Vec<f64> = set.iter().map(|&i| { let s = &res[i].d[di(prof, nci, ei)]; norm3(if kind == "adiabatic" { s.ad_p } else { s.ex_p }) }).collect();
                        let odd: Vec<f64> = set.iter().map(|&i| { let s = &res[i].d[di(prof, nci, ei)]; norm3(if kind == "adiabatic" { half_diff(s.ad_p, s.ad_m) } else { half_diff(s.ex_p, s.ex_m) }) }).collect();
                        let (tx, tn, tm) = max_min_med(&tot);
                        let (ox, on, om) = max_min_med(&odd);
                        let pf = 3.0 * nc as f64;
                        println!(
                            "VALUES (ii) prof {} nc {} eps {} {} {}: |D| max {:.6e} min {:.6e} median {:.6e} cells per cycle (per frame {:.6e} {:.6e} {:.6e}); eps-odd part max {:.6e} min {:.6e} median {:.6e} cells per cycle",
                            if prof == 0 { "S" } else { "R" }, nc, e, kind, sn, tx, tn, tm, tx / pf, tn / pf, tm / pf, ox, on, om
                        );
                    }
                }
                if prof == 1 {
                    for (sn, set) in &sets {
                        let ro: Vec<f64> = set.iter().map(|&i| { let s = &res[i].d[di(1, nci, ei)]; norm3(half_diff(s.ex_p, s.exr_p)) }).collect();
                        let (x, _, m) = max_min_med(&ro);
                        println!("VALUES (iii) R nc {} eps {} {}: D_rev-odd (exact) largest {:.6e} median {:.6e} cells per cycle", nc, e, sn, x, m);
                    }
                }
            }
        }
    }
    for prof in 0..2usize {
        for (nci, &nc) in NCS.iter().enumerate() {
            for (ei, &e) in EPS3.iter().enumerate() {
                let w: Vec<f64> = non_edge.iter().map(|&i| res[i].d[di(prof, nci, ei)].w.abs()).collect();
                let wf: Vec<f64> = non_edge.iter().map(|&i| 2.0 * res[i].d[di(prof, nci, ei)].pm).collect();
                let db: Vec<f64> = non_edge.iter().map(|&i| res[i].d[di(prof, nci, ei)].debar.abs()).collect();
                let (wx, _, wm) = max_min_med(&w);
                let (fx, _, fm) = max_min_med(&wf);
                let (dx, _, dm) = max_min_med(&db);
                println!("VALUES (iv) prof {} nc {} eps {}: |W| per cycle largest {:.6e} median {:.6e} rad/beat; |W|/omega0 largest {:.6e} median {:.6e}; |Delta e_bar| largest {:.6e} median {:.6e} rad/beat", if prof == 0 { "S" } else { "R" }, nc, e, wx, wm, fx, fm, dx, dm);
            }
        }
    }
    for (ei, &e) in EPS3.iter().enumerate() {
        let de: Vec<f64> = non_edge.iter().map(|&i| res[i].de[ei].abs()).collect();
        let (x, _, m) = max_min_med(&de);
        println!("VALUES (iv) eps {}: steady shift |Delta e| largest {:.6e} median {:.6e} rad/beat", e, x, m);
        for (ti, tau) in [64usize, 256].iter().enumerate() {
            let wr: Vec<f64> = non_edge.iter().map(|&i| res[i].wramp[ei][ti].abs()).collect();
            let (x, _, m) = max_min_med(&wr);
            println!("VALUES (iv) eps {} ramp tau {}: |W_ramp| largest {:.6e} median {:.6e} rad/beat", e, tau, x, m);
        }
    }
    // (v) the reference pattern at light's speed
    let kref = [0.3, 0.0, 0.0];
    for a in 0..2usize {
        let r = pair_res(kref, a, &[], true);
        println!("VALUES (v) reference k = (0.3, 0, 0), drive on axis {}: c1 = {} c2 = {} (C-L: c1 = e_1 on axis 1, none on axis 2)", a + 1, fmt3(r.c1), fmt3(r.c2));
        for (ei, &e) in EPS3.iter().enumerate() {
            let v = v_driven(kref, a, e, Fault::NONE);
            println!("VALUES (v) axis {} eps {}: v_1(k; eps) = {:.12} (1 + eps = {:.12}); Delta e = {:+.9e} (3 eps k_1 = {:+.9e}); W_ramp {:+.3e} {:+.3e}", a + 1, e, v[0], 1.0 + e, r.de[ei], 3.0 * e * kref[0], r.wramp[ei][0], r.wramp[ei][1]);
            for prof in 0..2usize {
                for (nci, &nc) in NCS.iter().enumerate() {
                    let s = &r.d[di(prof, nci, ei)];
                    let dtot = [0, 1, 2].map(|b| s.ex_p[b] + 3.0 * nc as f64 * r.v0[b]);
                    println!("VALUES (v) axis {} prof {} nc {} eps {}: D adiabatic {:.3e} exact {:.3e}, D_tot {} (3 N_c = {}), eps-odd part {:.3e}, leakage p_minus {:.3e}, W {:+.3e}", a + 1, if prof == 0 { "S" } else { "R" }, nc, e, norm3(s.ad_p), norm3(s.ex_p), fmt3(dtot), 3 * nc, norm3(half_diff(s.ex_p, s.ex_m)), s.pm, s.w);
                }
            }
        }
    }
    // the sudden turn-on (reported, not staked)
    let su: Vec<f64> = non_edge.iter().map(|&i| res[i].sudden[2]).collect();
    let (sx, _, sm) = max_min_med(&su);
    println!("VALUES sudden turn-on (reported, not staked): p_minus at eps 0.05 largest {:.6e} median {:.6e}; the 6-beat window mean velocity is (1 - 2 p_minus) v_+(eps), printed per pair above (BOOKS mean6)", sx, sm);
}

// ------------------------------------------------------------------------------------------------------------------------------
// the amendment: time boundary (TB1 to TB3)
// ------------------------------------------------------------------------------------------------------------------------------

const TAUS: [usize; 6] = [1, 2, 4, 8, 16, 64];

fn tb(c: &Ctx) {
    let mut pairs: Vec<Pair> = Vec::new();
    for (pi, p) in c.pats.iter().enumerate() {
        for a in 0..3 {
            pairs.push(Pair { pi, a, minus: false, edge: p.edge[a] });
            if p.edge[a] {
                pairs.push(Pair { pi, a, minus: true, edge: true });
            }
        }
    }
    struct Row {
        sud: [f64; 3],
        low: [f64; 3],
        ramp: [[f64; 6]; 3],
        tenth: [usize; 3],
        t3: f64,
        angle: f64,
    }
    let rows: Vec<Row> = par_map(&pairs, c.th, |p| {
        let k = pair_k(c, p);
        let mut row = Row { sud: [0.0; 3], low: [0.0; 3], ramp: [[0.0; 6]; 3], tenth: [0; 3], t3: 0.0, angle: 0.0 };
        for (ei, &e) in EPS3.iter().enumerate() {
            row.sud[ei] = r_k(k, p.a, e, 0, Fault::NONE);
            row.low[ei] = r_k_lowest(k, p.a, e);
            for (ti, &t) in TAUS.iter().enumerate() {
                row.ramp[ei][ti] = r_k(k, p.a, e, t, Fault::NONE);
            }
            row.tenth[ei] = if row.sud[ei] == 0.0 { 0 } else { (1..=64).find(|&t| r_k(k, p.a, e, t, Fault::NONE) <= row.sud[ei] / 10.0).unwrap_or(0) };
            let (vt, vr) = (band_velocity(k, p.a, e, true), band_velocity(k, p.a, e, false));
            row.t3 = row.t3.max(maxabs(vr, [-vt[0], -vt[1], -vt[2]]));
            let (nt, nr) = (norm3(vt), norm3(vr));
            if nt > 0.0 && nr > 0.0 {
                let cs = ((0..3).map(|b| vt[b] * (-vr[b])).sum::<f64>() / (nt * nr)).clamp(-1.0, 1.0);
                row.angle = row.angle.max(cs.acos());
            }
        }
        row
    });
    for (i, p) in pairs.iter().enumerate() {
        let (pt, r) = (&c.pats[p.pi], &rows[i]);
        for (ei, &e) in EPS3.iter().enumerate() {
            println!(
                "TB pair {} m32={:?} axis {} lift={} edge={} period {} eps {}: R_k sudden {:.6e} (lowest order {:.6e}) ramp tau 1,2,4,8,16,64: [{}] tenth at tau {} beats ({:.4} of the period)",
                i, pt.m32, p.a + 1, if p.minus { "-pi" } else { "+pi" }, p.edge, pt.period, e, r.sud[ei], r.low[ei], r.ramp[ei].iter().map(|x| format!("{:.3e}", x)).collect::<Vec<_>>().join(", "), if r.tenth[ei] == 0 { "none within 64".to_string() } else { r.tenth[ei].to_string() }, r.tenth[ei] as f64 / pt.period as f64
            );
        }
        println!("TB pair {} velocity of the reflected part against minus the transmitted part: largest component difference {:.3e}, largest angle {:.3e} rad", i, r.t3, r.angle);
    }
    let ne: Vec<usize> = (0..pairs.len()).filter(|&i| !pairs[i].edge).collect();
    // TB1
    let t1: Vec<usize> = ne.iter().cloned().filter(|&i| rows[i].sud[1] > 1e-10).collect();
    let bad1: Vec<usize> = t1.iter().cloned().filter(|&i| !(3.6..=4.4).contains(&(rows[i].sud[2] / rows[i].sud[1]))).collect();
    for &i in &bad1 {
        println!("TB-NOT pair {} m32={:?} axis {} ratio R(0.05)/R(0.025) = {:.6}", i, c.pats[pairs[i].pi].m32, pairs[i].a + 1, rows[i].sud[2] / rows[i].sud[1]);
    }
    println!("BRANCH TB1: {} ({} non-edge pairs with R_k(0.025) > 1e-10 read; {} outside [3.6, 4.4])", if t1.is_empty() { "TB-NOT-READ" } else if bad1.is_empty() { "TB-QUADRATIC" } else { "TB-NOT" }, t1.len(), bad1.len());
    // TB2: every non-edge pair and strength with R(tau = 1) above 1e-10
    let mut n2 = 0usize;
    let mut slow: Vec<(usize, usize)> = Vec::new();
    let mut rising: Vec<(usize, usize)> = Vec::new();
    for &i in &ne {
        for ei in 0..3 {
            if rows[i].ramp[ei][0] > 1e-10 {
                n2 += 1;
                if rows[i].ramp[ei][4] > rows[i].ramp[ei][0] / 10.0 {
                    slow.push((i, ei));
                }
                if rows[i].ramp[ei][4] > rows[i].ramp[ei][0] {
                    rising.push((i, ei));
                }
            }
        }
    }
    for &(i, ei) in &slow {
        println!("TB-SLOW-TOO pair {} m32={:?} axis {} eps {}: R(16) = {:.6e} > R(1)/10 = {:.6e}", i, c.pats[pairs[i].pi].m32, pairs[i].a + 1, EPS3[ei], rows[i].ramp[ei][4], rows[i].ramp[ei][0] / 10.0);
    }
    println!("BRANCH TB2: {} ({} (pair, strength) cases with R(tau = 1) > 1e-10 read; {} with R(16) above R(1)/10, {} with R(16) above R(1))", if n2 == 0 { "TB-NOT-READ" } else if slow.is_empty() { "TB-FAST-ONLY" } else if !rising.is_empty() { "TB-UNLISTED" } else { "TB-SLOW-TOO" }, n2, slow.len(), rising.len());
    let t3 = ne.iter().map(|&i| rows[i].t3).fold(0.0, f64::max);
    let ang = ne.iter().map(|&i| rows[i].angle).fold(0.0, f64::max);
    println!("BRANCH TB3: {} (largest component difference {:.3e}, bar 1e-9; largest angle between the reflected velocity and minus the transmitted one {:.3e} rad)", if !ne.is_empty() && t3 <= 1e-9 { "TB-RETRACES" } else { "TB-TURNS" }, t3, ang);
    println!("VALUES (amendment): R_k at the three strengths, non-edge pairs");
    for (ei, &e) in EPS3.iter().enumerate() {
        let r: Vec<f64> = ne.iter().map(|&i| rows[i].sud[ei]).collect();
        let (x, _, m) = max_min_med(&r);
        let tn: Vec<f64> = ne.iter().filter(|&&i| rows[i].tenth[ei] > 0).map(|&i| rows[i].tenth[ei] as f64).collect();
        let tf: Vec<f64> = ne.iter().filter(|&&i| rows[i].tenth[ei] > 0).map(|&i| rows[i].tenth[ei] as f64 / c.pats[pairs[i].pi].period as f64).collect();
        let (txx, _, tmm) = max_min_med(&tn);
        let (_, _, tfm) = max_min_med(&tf);
        println!("VALUES (amendment) eps {}: R_k largest {:.6e} median {:.6e}; tau at which R has fallen to a tenth: largest {:.0} median {:.1} beats, median {:.4} of the pattern's period ({} of {} pairs reach a tenth within 64 beats)", e, x, m, txx, tmm, tfm, tn.len(), ne.len());
    }
    let kref = [0.3, 0.0, 0.0];
    for a in 0..2usize {
        for (ei, &e) in EPS3.iter().enumerate() {
            let s = r_k(kref, a, e, 0, Fault::NONE);
            let t = if s == 0.0 { None } else { (1..=64).find(|&t| r_k(kref, a, e, t, Fault::NONE) <= s / 10.0) };
            println!("VALUES (amendment) reference k = (0.3, 0, 0) axis {} eps {}: R_k = {:.3e}; tau at a tenth: {}", a + 1, e, s, t.map(|x| x.to_string()).unwrap_or_else(|| "none (R = 0: no reflection to fall)".to_string()));
        }
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the packet check (section 7)
// ------------------------------------------------------------------------------------------------------------------------------

fn packet(c: &Ctx) {
    let (l, sk, st) = sizing(c, 192.0);
    let rule = box_for(c.l1, 192.0).0;
    println!("PKT sizing: Lambda_1 {:.9}, Lambda_2 {:.9}; box {} cells (rule {}), sigma_k {:.6} (grid step {:.6}), sigma_tot {:.4} cells; finite-width bias of the free displacement at most {:.4} cells (0.0027 Lambda_2 x 192 at sigma_k 0.0735; here (sigma_k^2/2) Lambda_2 x 192 = {:.4})", c.l1, c.l2, l, rule, sk, 2.0 * PI / l as f64, st, 0.0027 * c.l2 * 192.0, sk * sk / 2.0 * c.l2 * 192.0);
    let pats = packet_patterns(c);
    let mut worst = 0.0f64;
    let mut nruns = 0usize;
    for (cls, pi) in &pats {
        let p = &c.pats[*pi];
        let refr = run_packet(&spec(c, *pi, 0, vec![0.0; 64], Fault::NONE, None));
        println!("PKT pattern {} class {} m32={:?} places={:?} reference eps 0: displacement {} prediction {} difference {:.3e} norm {:.15} kdev {:.3e} wrap {:.3e} dress {:.3e} support {}", pi, cls, p.m32, p.places, fmt3(refr.disp), fmt3(refr.pred), maxabs(refr.disp, refr.pred), refr.norm1, refr.kdev, refr.wrap_max, refr.dress_p_minus, refr.n_support);
        worst = worst.max(maxabs(refr.disp, refr.pred));
        nruns += 1;
        for a in 0..3 {
            let mut drives: Vec<(String, Vec<f64>, f64)> = EPS3.iter().map(|&e| ("H".to_string(), schedule(Prof::H, 64, e, Fault::NONE), e)).collect();
            drives.push(("S".to_string(), schedule(Prof::S, 64, 0.05, Fault::NONE), 0.05));
            drives.push(("R".to_string(), schedule(Prof::R(PSI), 64, 0.05, Fault::NONE), 0.05));
            for (kind, lam, e) in drives {
                let r = run_packet(&spec(c, *pi, a, lam, Fault::NONE, None));
                let d = maxabs(r.disp, r.pred);
                worst = worst.max(d);
                nruns += 1;
                println!(
                    "PKT pattern {} m32={:?} axis {} drive {} eps {}: walker {} prediction {} difference {:.3e}; point-mode {} packet average minus point-mode {}; drive part: walker {} prediction {}; norm {:.15} kdev {:.3e} wrap {:.3e} dress {:.3e}",
                    pi, p.m32, a + 1, kind, e, fmt3(r.disp), fmt3(r.pred), d, fmt3(r.point), fmt3(sub3(r.pred, r.point)), fmt3(sub3(r.disp, refr.disp)), fmt3(sub3(r.pred, refr.pred)), r.norm1, r.kdev, r.wrap_max, r.dress_p_minus
                );
            }
        }
    }
    println!("BRANCH PKT: {} ({} runs, largest difference between the walker's centre displacement and the prediction {:.3e} cells, bar 5e-7)", if nruns > 0 && worst <= 5e-7 { "PKT-AGREE" } else { "PKT-DIFF" }, nruns, worst);
}

// ------------------------------------------------------------------------------------------------------------------------------
// plants (section 10 and the amendment's two)
// ------------------------------------------------------------------------------------------------------------------------------

fn plants(c: &Ctx, which: &str) -> Vec<u16> {
    let table: [(u16, &str, &str); 24] = [
        (1, "G-T1", "t1"),
        (2, "G-T1", "t1"),
        (3, "G-J", "j"),
        (4, "G-K", "k"),
        (5, "G-V", "v"),
        (6, "G-S1", "s1"),
        (7, "G-S1", "s1"),
        (8, "G-RT", "rt"),
        (9, "G-ORB", "orb"),
        (10, "G-A", "a"),
        (11, "G-T1", "t1"),
        (12, "G-J", "j"),
        (13, "G-WRAP", "wrap"),
        (14, "G-DRESS", "dress"),
        (15, "G-PKT0", "pkt0"),
        (16, "G-W3", "w3"),
        (17, "G-FL", "fl"),
        (18, "G-WK", "wk"),
        (19, "G-W3", "w3"),
        (20, "G-LIFT", "lift"),
        (21, "G-PKT0", "pkt0"),
        (22, "G-LIPS", "lips"),
        (117, "G-TB", "tb"),
        (118, "G-TB", "tb"),
    ];
    let mut not = Vec::new();
    for &(n, check, gate) in table.iter() {
        if which != "all" && which.parse::<u16>().ok() != Some(n) {
            continue;
        }
        let label = if n >= 100 { format!("A1-{}", n - 100) } else { n.to_string() };
        let (cc, fault) = if n == 13 {
            let mut c2 = Ctx { l: c.l, th: c.th, pats: c.pats.clone(), orbs: c.orbs.clone(), box_cells: Some(32), l1: c.l1, l2: c.l2 };
            c2.box_cells = Some(32);
            (Some(c2), Fault::NONE)
        } else {
            (None, Fault(n))
        };
        let outs = run_gate(gate, cc.as_ref().unwrap_or(c), fault);
        let convicted = outs.iter().any(|o| !o.ok);
        for o in &outs {
            println!("PLANT {} check {}: {}", label, o.name, o.detail);
        }
        println!("PLANT {} {} by {}", label, if convicted { "CONVICTED" } else { "NOT CONVICTED" }, check);
        if !convicted {
            not.push(n);
        }
    }
    not
}

// ------------------------------------------------------------------------------------------------------------------------------

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let th: usize = std::env::var("HELD_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(4);
    let mut l = 32usize;
    let mut box_cells: Option<usize> = None;
    let mut no_gates = false;
    let mut gate_set = "all".to_string();
    let mut backend = "frozen".to_string();
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--lattice" => {
                l = args[i + 1].parse().expect("--lattice N");
                i += 1;
            }
            "--box" => {
                box_cells = Some(args[i + 1].parse().expect("--box L"));
                i += 1;
            }
            "--no-gates" => no_gates = true,
            "--backend" => {
                backend = args[i + 1].clone();
                i += 1;
            }
            "--set" => {
                gate_set = args[i + 1].clone();
                if !(gate_set == "modes" || gate_set == "packet" || gate_set == "all") {
                    eprintln!("--set modes|packet|all");
                    std::process::exit(2);
                }
                i += 1;
            }
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    if !(l == 8 || l == 16 || l == 32) {
        eprintln!("--lattice must divide 32 and hold the multiples of 2 pi/8: 8, 16 or 32");
        std::process::exit(2);
    }
    if let Some(b) = box_cells {
        if !b.is_power_of_two() || b < 16 {
            eprintln!("--box must be a power of two, at least 16");
            std::process::exit(2);
        }
    }
    let cmd = pos.first().map(|s| s.as_str()).unwrap_or("gates");
    let table_path = backend.strip_prefix("table:").map(|s| s.to_string());
    bx::set(match backend.as_str() {
        "frozen" => bx::Backend::Frozen,
        "platform" => bx::Backend::Walkx(holon_kernel_ref::walkx::trig::Mode::Platform),
        "kernel" => bx::Backend::Walkx(holon_kernel_ref::walkx::trig::Mode::Kernel),
        _ => match &table_path {
            Some(p) => bx::Backend::Table(bx::load_table(p)),
            None => {
                eprintln!("--backend frozen|platform|kernel|table:<file>");
                std::process::exit(2);
            }
        },
    });
    let (pats, orbs) = build(l, th);
    let (l1, l2) = lambdas(&pats);
    let ctx = Ctx { l, th, pats, orbs, box_cells, l1, l2 };
    println!("DRIFT-1 {} lattice {} threads {} box {}", cmd, l, th, box_cells.map(|b| format!("{} (override, development only)", b)).unwrap_or_else(|| "by the rule of section 7".to_string()));
    match cmd {
        "gates" => {
            all_gates(&ctx, &gate_set);
        }
        "modes" | "packet" | "tb" => {
            if !no_gates {
                let red = all_gates(&ctx, if cmd == "packet" { "packet" } else { "modes" });
                if !red.is_empty() {
                    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
                    return;
                }
            }
            match cmd {
                "modes" => {
                    println!("ARM modes, read under gate set: {}", if no_gates { "none (--no-gates, development)" } else { "modes" });
                    modes(&ctx)
                }
                "packet" => {
                    println!("ARM packet, read under gate set: {}", if no_gates { "none (--no-gates, development)" } else { "packet" });
                    packet(&ctx)
                }
                _ => {
                    println!("ARM tb, read under gate set: {}", if no_gates { "none (--no-gates, development)" } else { "modes" });
                    tb(&ctx)
                }
            }
        }
        "sizing" => sizing_report(&ctx),
        "plants" => {
            let which = pos.get(1).map(|s| s.as_str()).unwrap_or("all");
            let nc = plants(&ctx, which);
            if nc.is_empty() {
                println!("BRANCH plants: every plant convicted by its named check");
            } else {
                println!("BRANCH plants: B0, instrument fault, not convicted: {}", nc.iter().map(|x| format!("({})", x)).collect::<Vec<_>>().join(" "));
            }
        }
        _ => {
            eprintln!("usage: drift1 gates|modes|packet|tb|plants [n|all] [--lattice N] [--box L] [--no-gates] [--set modes|packet|all]");
            std::process::exit(2);
        }
    }
    if let Some(p) = &table_path {
        let n = bx::write_missing(&format!("{}.missing", p));
        let t = bx::table().unwrap();
        eprintln!("TABLE hits {} misses {} distinct requests written {}", t.hits.load(std::sync::atomic::Ordering::Relaxed), t.misses.load(std::sync::atomic::Ordering::Relaxed), n);
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
}

/// G-0's exact-D bar from the rounding of the 64-beat product: per beat `beat_grad` is 75 quaternion products (28 flops each) and the three
/// matrix derivative updates and the product are 3 x 72 + 32 flops; 64 beats; unit roundoff 2^-53; the quantity summed is at most `3 N |v|` with `|v| <= 1`.
fn g0_bar() -> f64 {
    let per_beat = 75.0 * 28.0 + 3.0 * 72.0 + 32.0;
    per_beat * 64.0 * 2f64.powi(-53) * 3.0 * 64.0
}

/// The per-axis box of section 7 for the staked parameters (diagnostic, no gate): sigma_tot along each position axis for each drive axis.
fn sizing_report(c: &Ctx) {
    let lam = lambdas_axis(&c.pats);
    let sk = 2.0 * PI / 128.0;
    let n = 192.0;
    let sx = 1.0 / (2.0 * sk);
    println!("SIZING sigma_k {:.6} (one grid step of a 128-cell axis, two of a 256-cell axis), sigma_x {:.4}, N = 192 frames; Lambda_1 (all) {:.6}", sk, sx, c.l1);
    let mut need = [[0usize; 3]; 3];
    for d in 0..3 {
        for b in 0..3 {
            let st = (sx * sx + (sk * lam[d][b] * n).powi(2)).sqrt();
            let mut l = 64usize;
            while (l as f64) / 2.0 < 6.5 * st {
                l *= 2;
            }
            need[d][b] = l;
            println!("SIZING drive axis {} position axis {}{}: row norm Lambda {:.6}, sigma_tot {:.4} cells, 6.5 sigma_tot {:.2}, smallest power-of-two L {}", d + 1, b + 1, if b == d { " (driven)" } else { "" }, lam[d][b], st, 6.5 * st, l);
        }
        let sites: f64 = need[d].iter().map(|&l| 2.0 * l as f64).product();
        println!("SIZING drive axis {}: box {:?} cells = {:.0} half-cell sites; 32 B per site per state: {:.2} GB; this code's peak (cells, scratch, transform pair, weights) 144 B per site: {:.2} GB; lean (cells + scratch only) 64 B per site: {:.2} GB", d + 1, need[d], sites, sites * 32.0 / 1e9, sites * 144.0 / 1e9, sites * 64.0 / 1e9);
    }
}

//! ONE-READ-1, the referee's two-sector half (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07): G0 (ii) for the two-sector
//! copies of the read, and the landing values of plants P1, P7, P8, P10. The flavour half is `holon-closure/examples/one_read1.rs`.
//!
//!     one_read1_baryo g0       sector_walk's readop (through `Ticks`), frame_sixteen's and frame_words' trace reads (text-pinned copies),
//!                              walk.rs's rop (an extra copy, reported) against the shared path
//!     one_read1_baryo exact    the stake's EXACT rows on this carrier (G2's offset-1 equality, G3's A4, G7's p edges)
//!     one_read1_baryo plants   P1, P7, P8, P10
//!     one_read1_baryo r1 <p> <kappa> [K] [--staked]       R1 and section 8's unit X at one floor-2 point (RUN_PLAN.md)
//!     one_read1_baryo excess <K> <p> <kappa> [--staked]   G3, G7's p edges and section 8's excess at one floor-3 point
//!
//! The shared path: `(A, B, X) -> u = (X, 0, (A - B)/2)`, `u -> one_read::bloch(n, e) u` with `n = (s2, 0, -c2)`, then back.
//! P8 and P10 run off the grid (`K = 17`); P1 at the three banked points of G3; P7 at `kappa = 2 x 0.0358`.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;
use holon_closure::one_read::{self, CMat};

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
}

/// The read through the shared path on a sector state `(A, B, X)`, axis from `p`, width `e`: `one_read::apply_sector`.
fn shared_read(y: &mut [f64; 3], p: f64, e: f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    one_read::apply_sector(y, s2, c2, e);
}

/// The same map as a Bloch round trip through `one_read::bloch` (the form the first referee pass used; kept to show what the
/// carrier form buys on the EXACT rows).
fn shared_read_bloch(y: &mut [f64; 3], p: f64, e: f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let b = one_read::bloch([s2, 0.0, -c2], e);
    let half = 0.5 * (y[0] + y[1]);
    let u = one_read::read_bloch(&b, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
    *y = [half + u[2], half - u[2], u[0]];
}

/// The same map through `one_read::bloch_minus_identity` with `beta = 1.0 - e`: `u -> u + D u`, then back to `(A, B, X)`.
fn shared_read_delta(y: &mut [f64; 3], p: f64, e: f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let d = one_read::bloch_minus_identity([s2, 0.0, -c2], 1.0 - e);
    let u = [y[2], 0.0, 0.5 * (y[0] - y[1])];
    let du = one_read::read_bloch(&d, u);
    let half = 0.5 * (y[0] + y[1]);
    let uz = u[2] + du[2];
    *y = [half + uz, half - uz, u[0] + du[0]];
}

/// Amendment 1's plant on G7's `p` edges: at `p = 1` the read's axis tilted off the edge by `s2` (`1e-12`, `1e-8`, `1e-6`).
fn plant_offdiag_read(y: &mut [f64; 3], _p: f64, e: f64) {
    one_read::apply_sector(y, 1e-12, 1.0, e);
}
fn plant_offdiag_read_8(y: &mut [f64; 3], _p: f64, e: f64) {
    one_read::apply_sector(y, 1e-8, 1.0, e);
}
fn plant_offdiag_read_6(y: &mut [f64; 3], _p: f64, e: f64) {
    one_read::apply_sector(y, 1e-6, 1.0, e);
}

/// The plant of P8: at `p = 1` the read keeps the coherence and damps the population difference: `apply_sector` with the axis turned
/// to `x` (`s2 = 1`, `c2 = 0`).
fn plant_p8_read(y: &mut [f64; 3], e: f64) {
    one_read::apply_sector(y, 1.0, 0.0, e);
}

fn evolve(y: &mut [f64; 3], om: f64, sv: f64) {
    let eq = N_EQ_PER_FLAVOUR;
    y[0] = eq + (y[0] - eq) * (-om).exp() + sv;
    y[2] *= (-0.5 * om).exp();
}

fn gate(name: &str, ok: bool) -> bool {
    println!("GATE {}: {}", name, if ok { "PASS" } else { "RED" });
    ok
}

fn g0() -> bool {
    let mut rng = Rng(0x0e_0e_ad_02);
    println!("=== G0 (ii): the two-sector copies against the shared path");
    // sector_walk's readop, exercised as it stands: random three-frame Ticks, both orders; the shared walk repeats evolve verbatim
    let (mut ws, mut wsb, mut bits) = (0.0f64, 0.0f64, 0usize);
    for _ in 0..1000 {
        let p = 0.02 + 0.96 * rng.next();
        let kappa = 3.0 * rng.next();
        let t = Ticks { om: (0..3).map(|_| rng.next()).collect(), sv: (0..3).map(|_| 0.3 * rng.next()).collect(), h: (0..3).map(|_| rng.next()).collect(), decays: 1.0 };
        for (order, read_first) in [(Order::ER, false), (Order::RE, true)] {
            let rec = sector_walk(&t, p, kappa, order, true, true).state;
            let walk_with = |rd: fn(&mut [f64; 3], f64, f64)| -> [f64; 3] {
                let mut y = [N_EQ_PER_FLAVOUR, N_EQ_PER_FLAVOUR, 0.0];
                for k in 0..3 {
                    let e = (-kappa * t.h[k]).exp();
                    if read_first {
                        rd(&mut y, p, e);
                        evolve(&mut y, t.om[k], t.sv[k]);
                    } else {
                        evolve(&mut y, t.om[k], t.sv[k]);
                        rd(&mut y, p, e);
                    }
                }
                y
            };
            let (y, yb) = (walk_with(shared_read), walk_with(shared_read_bloch));
            for q in 0..3 {
                ws = ws.max((rec[q] - y[q]).abs());
                wsb = wsb.max((rec[q] - yb[q]).abs());
                if rec[q].to_bits() != y[q].to_bits() {
                    bits += 1;
                }
            }
        }
    }
    println!("  sector_walk readop (three frames, ER and RE) against apply_sector: worst {:.3e}, {} of 6000 components differ in any bit; against the bloch round trip: worst {:.3e} (bar 1e-15)", ws, bits, wsb);
    let ws = if bits == 0 { ws.max(wsb) } else { f64::INFINITY };

    // text-pinned copies: the closures as written in the examples and in walk.rs, run verbatim
    let fs = include_str!("frame_sixteen.rs");
    let fw = include_str!("frame_words.rs");
    let wk = include_str!("../src/walk.rs");
    let pin_fs = fs.contains("    let read = |y: &mut [f64; 3], hh: f64| {\n        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];\n        let f = ((-KAPPA * hh).exp() - 1.0) * c;\n        for i in 0..3 {\n            y[i] += f * vec3[i];\n        }\n    };");
    let pin_fw = fw.contains("            let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];\n            let f = ((-KAPPA * hh).exp() - 1.0) * c;\n            for j in 0..3 {\n                y[j] += f * vec3[j];\n            }");
    let pin_wk = wk.contains("                    let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];\n                    let f = ((-kap * hh).exp() - 1.0) * c;\n                    for j in 0..3 {\n                        y[j] += f * vec3[j];\n                    }");
    println!("  text pins: frame_sixteen read closure {}, frame_words read {}, walk.rs rop {}", pin_fs, pin_fw, pin_wk);
    let copy = |y: &mut [f64; 3], p: f64, kap: f64, hh: f64| {
        let s2 = 2.0 * (p * (1.0 - p)).sqrt();
        let c2 = 2.0 * p - 1.0;
        let vec3 = [s2, -s2, c2];
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-kap * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let (mut wfs, mut wwk, mut bfs, mut bwk) = (0.0f64, 0.0f64, 0usize, 0usize);
    for _ in 0..1000 {
        let y0 = [rng.next(), rng.next(), rng.next() - 0.5];
        let hh = 3.0 * rng.next();
        // frame_sixteen and frame_words: P = 0.5, KAPPA = 0.0358 (their constants)
        let (mut a, mut b, mut c) = (y0, y0, y0);
        copy(&mut a, 0.5, 0.0358, hh);
        shared_read(&mut b, 0.5, (-0.0358 * hh).exp());
        shared_read_bloch(&mut c, 0.5, (-0.0358 * hh).exp());
        for q in 0..3 {
            wfs = wfs.max((a[q] - c[q]).abs());
            bfs += (a[q].to_bits() != b[q].to_bits()) as usize;
        }
        // walk.rs: any p, any kap
        let (p, kap) = (0.02 + 0.96 * rng.next(), 3.0 * rng.next());
        let (mut a, mut b, mut c) = (y0, y0, y0);
        copy(&mut a, p, kap, hh);
        shared_read(&mut b, p, (-kap * hh).exp());
        shared_read_bloch(&mut c, p, (-kap * hh).exp());
        for q in 0..3 {
            wwk = wwk.max((a[q] - c[q]).abs());
            bwk += (a[q].to_bits() != b[q].to_bits()) as usize;
        }
    }
    println!("  frame_sixteen and frame_words read (P = 0.5, KAPPA = 0.0358): against apply_sector {} of 3000 components differ in any bit; against the bloch round trip worst {:.3e}", bfs, wfs);
    println!("  walk.rs rop (reported, not in the stake's list): against apply_sector {} of 3000 differ in any bit; against the bloch round trip worst {:.3e} (bar 1e-15)", bwk, wwk);
    gate("G0 (ii) [two-sector copies]", ws <= 1e-15 && pin_fs && pin_fw && wfs <= 1e-15 && bfs == 0)
}

/// frame_sixteen's trace through the shared path, with the read width at moment `j` multiplied by `1 + ramp j/3` (P10's plant).
fn trace16(t: &Ticks, j: usize, b: usize, p: f64, kap: f64, ramp: f64) -> f64 {
    trace16_with(t, j, b, p, kap, ramp, shared_read)
}

fn trace16_with(t: &Ticks, j: usize, b: usize, p: f64, kap: f64, ramp: f64, rd: fn(&mut [f64; 3], f64, f64)) -> f64 {
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let width = |k: usize| -> f64 { if k < m { t.h[k..(k + 3).min(m)].iter().sum() } else { 0.0 } };
    let mut y = [eq, eq, 0.0f64];
    let e_of = |w: f64| (-kap * (1.0 + ramp * j as f64 / 3.0) * w).exp();
    let mut k = 0;
    while k < m {
        let q = 3.min(m - k);
        let w = width(k + 3 * b);
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                rd(&mut y, p, e_of(w));
            }
            evolve(&mut y, t.om[k + i], t.sv[k + i]);
        }
        if at == q {
            rd(&mut y, p, e_of(w));
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

/// frame_words' trace through the shared path (P = 0.5).
fn trace_words(t: &Ticks, word: &[u8], kap: f64) -> f64 {
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let set: Vec<usize> = word.iter().enumerate().filter(|(_, &b)| b == 1).map(|(j, _)| j).collect();
    let mut y = [eq, eq, 0.0f64];
    for k in 0..m {
        evolve(&mut y, t.om[k], t.sv[k]);
        if !set.is_empty() {
            let hh = set.iter().map(|&j| if k + j < m { t.h[k + j] } else { 0.0 }).sum::<f64>() / set.len() as f64;
            shared_read(&mut y, 0.5, (-kap * hh).exp());
        }
    }
    y[0] + y[1] - 2.0 * eq
}

/// One sector's trace of the excess along `t`, read with `rd`, the read after the travel (ER) or before it (RE).
fn sector_trace(t: &Ticks, p: f64, kap: f64, read_first: bool, rd: fn(&mut [f64; 3], f64, f64)) -> f64 {
    let mut y = [N_EQ_PER_FLAVOUR, N_EQ_PER_FLAVOUR, 0.0];
    for k in 0..t.h.len() {
        let e = (-kap * t.h[k]).exp();
        if read_first {
            rd(&mut y, p, e);
            evolve(&mut y, t.om[k], t.sv[k]);
        } else {
            evolve(&mut y, t.om[k], t.sv[k]);
            rd(&mut y, p, e);
        }
    }
    y[0] + y[1] - 2.0 * N_EQ_PER_FLAVOUR
}

/// The stake's EXACT rows on the two-sector carrier, read through the shared path (`apply_sector`) and, beside it, through the Bloch
/// round trip: G2's offset-1 equality, G3's A4, G7's `p` edges. Each must read exactly `0`.
fn exact_rows() -> bool {
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);
    println!("=== G2's offset-1 equality: frame_sixteen's trace at (j = 0, b = 0) against (j = 3, b = 1), P = 0.5, KAPPA = 0.0358, K = {:.4}, rungs 32, 64, 128", kk);
    let mut ok = true;
    for n in [32.0, 64.0, 128.0] {
        let t = Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1));
        let d = trace16_with(&t, 0, 0, 0.5, 0.0358, 0.0, shared_read) - trace16_with(&t, 3, 1, 0.5, 0.0358, 0.0, shared_read);
        let db = trace16_with(&t, 0, 0, 0.5, 0.0358, 0.0, shared_read_bloch) - trace16_with(&t, 3, 1, 0.5, 0.0358, 0.0, shared_read_bloch);
        let dd = trace16_with(&t, 0, 0, 0.5, 0.0358, 0.0, shared_read_delta) - trace16_with(&t, 3, 1, 0.5, 0.0358, 0.0, shared_read_delta);
        ok &= d == 0.0;
        println!("  rung {}: apply_sector {:e}; bloch round trip {:e}; bloch_minus_identity round trip {:e}", n, d, db, dd);
    }
    println!("=== G3's A4: every read width set to the mean, p = 0.5, kappa = 0.0358, edges_tau(64), net per decay ER - RE");
    let t = Ticks::new(&s, &edges_tau(64.0, Z0, Z1));
    let mean = t.h.iter().sum::<f64>() / t.h.len() as f64;
    let flat = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: vec![mean; t.h.len()], decays: t.decays };
    let rec = two_sector_ticks(&flat, 0.5, 0.0358, Order::ER, Order::RE, true, true).net_per_decay;
    let a4 = (sector_trace(&flat, 0.5, 0.0358, false, shared_read) - sector_trace(&flat, 0.5, 0.0358, true, shared_read)) / flat.decays;
    let a4b = (sector_trace(&flat, 0.5, 0.0358, false, shared_read_bloch) - sector_trace(&flat, 0.5, 0.0358, true, shared_read_bloch)) / flat.decays;
    let a4d = (sector_trace(&flat, 0.5, 0.0358, false, shared_read_delta) - sector_trace(&flat, 0.5, 0.0358, true, shared_read_delta)) / flat.decays;
    ok &= a4 == 0.0;
    println!("  the record's instrument {:e}; apply_sector {:e}; bloch round trip {:e}; bloch_minus_identity round trip {:e}", rec, a4, a4b, a4d);
    println!("=== G7's p edges: p = 0 and 1, K in (10, 30, 100), kappa in (0.5, 1, 3), the frame ladder 16 to 512: net per decay ER - RE");
    let (mut nonzero, mut nonzero_b, mut worst_b, mut cases) = (0usize, 0usize, 0.0f64, 0usize);
    let (mut nonzero_d, mut worst_d, mut plant_min, mut plant_max) = (0usize, 0.0f64, f64::INFINITY, 0.0f64);
    let (mut tilt_min, mut tilt_max, mut tilt_zero) = ([f64::INFINITY; 2], [0.0f64; 2], [0usize; 2]);
    for kk in [10.0, 30.0, 100.0] {
        let s = source(kk);
        for &nf in FRAME_LADDER.iter() {
            let t = Ticks::new(&s, &edges_geo(nf, 0.0));
            for p in [0.0, 1.0] {
                for kap in [0.5, 1.0, 3.0] {
                    cases += 1;
                    let n = (sector_trace(&t, p, kap, false, shared_read) - sector_trace(&t, p, kap, true, shared_read)) / t.decays;
                    let nb = (sector_trace(&t, p, kap, false, shared_read_bloch) - sector_trace(&t, p, kap, true, shared_read_bloch)) / t.decays;
                    nonzero += (n != 0.0) as usize;
                    nonzero_b += (nb != 0.0) as usize;
                    worst_b = worst_b.max(nb.abs());
                    let nd = (sector_trace(&t, p, kap, false, shared_read_delta) - sector_trace(&t, p, kap, true, shared_read_delta)) / t.decays;
                    nonzero_d += (nd != 0.0) as usize;
                    worst_d = worst_d.max(nd.abs());
                    let np = (sector_trace(&t, p, kap, false, plant_offdiag_read) - sector_trace(&t, p, kap, true, plant_offdiag_read)) / t.decays;
                    plant_min = plant_min.min(np.abs());
                    plant_max = plant_max.max(np.abs());
                    for (i, rd) in [plant_offdiag_read_8 as fn(&mut [f64; 3], f64, f64), plant_offdiag_read_6].iter().enumerate() {
                        let v = ((sector_trace(&t, p, kap, false, *rd) - sector_trace(&t, p, kap, true, *rd)) / t.decays).abs();
                        tilt_min[i] = tilt_min[i].min(v);
                        tilt_max[i] = tilt_max[i].max(v);
                        tilt_zero[i] += (v == 0.0) as usize;
                    }
                }
            }
        }
    }
    ok &= nonzero == 0;
    println!("  {} cases: apply_sector nonzero in {}; bloch round trip nonzero in {}, largest |net| {:e}; bloch_minus_identity round trip nonzero in {}, largest {:e}", cases, nonzero, nonzero_b, worst_b, nonzero_d, worst_d);
    println!("  the axis tilted off the edge (apply_sector, s2): 1e-12: |net| from {:e} to {:e}; 1e-8: from {:e} to {:e}, zero in {}; 1e-6: from {:e} to {:e}, zero in {} (of {} cases)", plant_min, plant_max, tilt_min[0], tilt_max[0], tilt_zero[0], tilt_min[1], tilt_max[1], tilt_zero[1], cases);
    gate("EXACT rows on the two-sector carrier through the shared path", ok)
}

// =====================================================================================================================
// G2 and G3 at the records' own points (the referee's reads; the tier reads follow)
// =====================================================================================================================
#[derive(Clone, Copy, PartialEq)]
enum Rd {
    /// the instrument's order: `one_read::apply_sector` (bit for bit `readop`)
    Carrier,
    /// the operator form: `one_read::bloch` around the section-3 map `(A, B, X) -> u -> (A, B, X)`
    Operator,
    /// amendment 1's plant: the operator form with the width off by 1e-9 (`kappa h -> kappa h (1 + 1e-9)`)
    OperatorWidthPlant,
    /// the same plant at 1e-3, for the rows whose derived bound a 1e-9 width cannot reach
    OperatorWidthPlantMilli,
}

fn rd_apply(rd: Rd, y: &mut [f64; 3], p: f64, kap: f64, hh: f64) {
    match rd {
        Rd::Carrier => shared_read(y, p, (-kap * hh).exp()),
        Rd::Operator => shared_read_bloch(y, p, (-kap * hh).exp()),
        Rd::OperatorWidthPlant => shared_read_bloch(y, p, (-(kap * hh * (1.0 + 1e-9))).exp()),
        Rd::OperatorWidthPlantMilli => shared_read_bloch(y, p, (-(kap * hh * (1.0 + 1e-3))).exp()),
    }
}

/// A trace and its bookkeeping for the bound: `(trace, reads, max |component|)`.
type Tb = (f64, usize, f64);
fn ymax(y: &[f64; 3], m: f64) -> f64 {
    m.max(y[0].abs()).max(y[1].abs()).max(y[2].abs())
}

fn walk16(t: &Ticks, j: usize, b: usize, p: f64, kap: f64, rd: Rd) -> Tb {
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let width = |k: usize| -> f64 { if k < m { t.h[k..(k + 3).min(m)].iter().sum() } else { 0.0 } };
    let (mut y, mut nr, mut ym) = ([eq, eq, 0.0f64], 0usize, eq);
    let mut k = 0;
    while k < m {
        let q = 3.min(m - k);
        let w = width(k + 3 * b);
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                rd_apply(rd, &mut y, p, kap, w);
                nr += 1;
            }
            evolve(&mut y, t.om[k + i], t.sv[k + i]);
            ym = ymax(&y, ym);
        }
        if at == q {
            rd_apply(rd, &mut y, p, kap, w);
            nr += 1;
        }
        ym = ymax(&y, ym);
        k += q;
    }
    (y[0] + y[1] - 2.0 * eq, nr, ym)
}

fn walk_words(t: &Ticks, word: &[u8], kap: f64, rd: Rd) -> Tb {
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let set: Vec<usize> = word.iter().enumerate().filter(|(_, &b)| b == 1).map(|(j, _)| j).collect();
    let (mut y, mut nr, mut ym) = ([eq, eq, 0.0f64], 0usize, eq);
    for k in 0..m {
        evolve(&mut y, t.om[k], t.sv[k]);
        if !set.is_empty() {
            let hh = set.iter().map(|&j| if k + j < m { t.h[k + j] } else { 0.0 }).sum::<f64>() / set.len() as f64;
            rd_apply(rd, &mut y, 0.5, kap, hh);
            nr += 1;
        }
        ym = ymax(&y, ym);
    }
    (y[0] + y[1] - 2.0 * eq, nr, ym)
}

fn walk_sector(t: &Ticks, p: f64, kap: f64, read_first: bool, rd: Rd) -> Tb {
    let (mut y, mut ym) = ([N_EQ_PER_FLAVOUR, N_EQ_PER_FLAVOUR, 0.0], N_EQ_PER_FLAVOUR);
    for k in 0..t.h.len() {
        if read_first {
            rd_apply(rd, &mut y, p, kap, t.h[k]);
            evolve(&mut y, t.om[k], t.sv[k]);
        } else {
            evolve(&mut y, t.om[k], t.sv[k]);
            rd_apply(rd, &mut y, p, kap, t.h[k]);
        }
        ym = ymax(&y, ym);
    }
    (y[0] + y[1] - 2.0 * N_EQ_PER_FLAVOUR, t.h.len(), ym)
}

/// The dilated walk through `one_read::dilation` and `reduce` (the antilepton's read is `Theta U^-1 Theta^-1`, equal to `U` here: G6 (c)).
fn walk_dilated(t: &Ticks, p: f64, kap: f64, read_first: bool) -> f64 {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let eq = N_EQ_PER_FLAVOUR;
    let a = one_read::pauli_dot([s2, 0.0, -c2]);
    let mut nm = CMat::zeros(2);
    nm.a = vec![[eq, 0.0], [0.0, 0.0], [0.0, 0.0], [eq, 0.0]];
    for k in 0..t.h.len() {
        let theta = 0.5 * (-kap * t.h[k]).exp().acos();
        let u = one_read::dilation(&a, theta);
        let ev = |n: &mut CMat| {
            let om = t.om[k];
            let a00 = n.at(0, 0);
            n.set(0, 0, [eq + (a00[0] - eq) * (-om).exp() + t.sv[k], a00[1]]);
            let x = n.at(0, 1);
            n.set(0, 1, [x[0] * (-0.5 * om).exp(), x[1] * (-0.5 * om).exp()]);
            let x = n.at(0, 1);
            n.set(1, 0, [x[0], -x[1]]);
        };
        if read_first {
            nm = one_read::reduce(&u, &nm);
            ev(&mut nm);
        } else {
            ev(&mut nm);
            nm = one_read::reduce(&u, &nm);
        }
    }
    nm.at(0, 0)[0] + nm.at(1, 1)[0] - 2.0 * eq
}

/// The bound on one trace's difference between two forms: `6 E N Y`, `E = 64 u` per application (amendment 1, section 2).
fn tb_bound(x: &Tb) -> f64 {
    6.0 * 64.0 * (f64::EPSILON / 2.0) * x.1 as f64 * x.2
}

fn records() {
    let forms = [(Rd::Carrier, "carrier"), (Rd::Operator, "operator"), (Rd::OperatorWidthPlant, "plant")];
    let forms4 = [(Rd::Carrier, "carrier"), (Rd::Operator, "operator"), (Rd::OperatorWidthPlant, "plant"), (Rd::OperatorWidthPlantMilli, "plant at 1e-3")];
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);
    println!("=== G2, FRAME-SIXTEEN-1's eight read moments (P = 0.5, KAPPA = 0.0358, K = {:.4}, rungs 32, 64, 128): excess over the unit", kk);
    let banked = [(0usize, 2usize, 0.33330), (0, 1, 0.66664), (0, 0, 1.00000), (1, 3, 1.00000), (1, 2, 1.33330), (1, 1, 1.66650), (1, 0, 1.99960)];
    let rungs: Vec<(f64, Ticks)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1)))).collect();
    let mut vals: Vec<Vec<f64>> = vec![];
    let mut bnds: Vec<f64> = vec![];
    for (rd, _) in forms {
        let refs: Vec<Tb> = rungs.iter().map(|(_, t)| walk16(t, 3, 0, 0.5, 0.0358, rd)).collect();
        let a_of = |j: usize, b: usize| -> (f64, f64) {
            let mut f = [0.0; 3];
            let mut df = [0.0; 3];
            for (i, (n, t)) in rungs.iter().enumerate() {
                let x = walk16(t, j, b, 0.5, 0.0358, rd);
                f[i] = SOURCE_SHARE * n * (x.0 - refs[i].0) / t.decays;
                df[i] = SOURCE_SHARE * n * (tb_bound(&x) + tb_bound(&refs[i])) / t.decays;
            }
            (2.0 * f[2] - f[1], 2.0 * df[2] + df[1])
        };
        let (x, dx) = a_of(0, 0);
        let mut v = vec![];
        for &(b, j, _) in &banked {
            let (a, da) = a_of(j, b);
            let r = a / x;
            v.push(r);
            if rd == Rd::Carrier {
                bnds.push((da + r.abs() * dx) / x.abs());
            }
        }
        vals.push(v);
    }
    for (i, &(b, j, bk)) in banked.iter().enumerate() {
        let off = b as f64 + (3 - j) as f64 / 3.0;
        println!("  b = {}, j = {} (offset {:.4}): banked {:.5}; carrier {:.9}; operator {:.9}; |op - carrier| {:.2e} (derived bound {:.2e}); plant - carrier {:.2e}; |op/offset - 1| {:.3} % (bar 0.2 %)",
            b, j, off, bk, vals[0][i], vals[1][i], (vals[1][i] - vals[0][i]).abs(), bnds[i], (vals[2][i] - vals[0][i]).abs(), 100.0 * (vals[1][i] / off - 1.0).abs());
    }

    println!("=== G2, FRAME-WORDS-1 (P = 0.5, KAPPA = 0.0358, rungs 32, 64, 128 at edges_tau(n)): A_phys(10|01) banked +1.152116e-3; the printed ratios");
    let wr: Vec<(f64, Ticks)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, Ticks::new(&s, &edges_tau(n, Z0, Z1)))).collect();
    let bits = |w: &str| -> Vec<u8> { w.bytes().map(|b| b - b'0').collect() };
    let pairs_a = [("10", "01", 1.000000), ("01", "10", -1.000000), ("10", "11", 0.500000), ("11", "01", 0.500000), ("11", "10", -0.500000), ("01", "11", -0.500000)];
    let pairs_b = [("0100", 1.00000), ("0010", 1.99960), ("0001", 2.99806), ("1100", 0.50000), ("1001", 1.49902), ("0110", 1.49980), ("1111", 1.49941)];
    for (rd, name) in forms {
        let a = |l: &str, r: &str| -> (f64, f64) {
            let mut f = [0.0; 3];
            let mut df = [0.0; 3];
            for (i, (n, t)) in wr.iter().enumerate() {
                let (xl, xr) = (walk_words(t, &bits(l), 0.0358, rd), walk_words(t, &bits(r), 0.0358, rd));
                f[i] = SOURCE_SHARE * n * (xl.0 - xr.0) / t.decays;
                df[i] = SOURCE_SHARE * n * (tb_bound(&xl) + tb_bound(&xr)) / t.decays;
            }
            (2.0 * f[2] - f[1], 2.0 * df[2] + df[1])
        };
        let (x, dx) = a("10", "01");
        let mut line = format!("  {}: A_phys(10|01) {:+.9e} (|over banked - 1| {:.2e}, bar 1e-4; derived bound on A {:.2e}); A over 10|01:", name, x, (x / 1.152116e-3 - 1.0).abs(), dx);
        for (l, r, bk) in pairs_a {
            let (v, _) = a(l, r);
            line += &format!(" {}|{} {:+.6} ({:+.6})", l, r, v / x, bk);
        }
        println!("{}", line);
        let (u1, du) = a("1000", "0100");
        let unit = -u1;
        let mut line = format!("    B over X' (X' {:+.6e}, bound {:.2e}):", unit, du);
        for (w, bk) in pairs_b {
            let (v, _) = a(w, "1000");
            line += &format!(" {} {:.5} ({:.5})", w, v / unit, bk);
        }
        println!("{}", line);
    }

    println!("=== G3, the two-sector walk's three banked points at every frame rate (dilated_read.txt: toy net per decay, ER against RE)");
    let banked3: [[f64; 6]; 3] = [
        [-2.7511823428e-4, -1.3327358473e-4, -6.6097238800e-5, -3.2981054302e-5, -1.6482077429e-5, -8.2399820698e-6],
        [1.0693355483e-4, 5.6606161044e-5, 2.8698945013e-5, 1.4399044041e-5, 7.2057030401e-6, 3.6036054811e-6],
        [-7.9279687240e-5, -3.9131228359e-5, -1.9496951560e-5, -9.7396220392e-6, -4.8686244744e-6, -2.4340902080e-6],
    ];
    let banked_dil: [[f64; 6]; 3] = [
        [-2.7511823428e-4, -1.3327358473e-4, -6.6097238801e-5, -3.2981054304e-5, -1.6482077429e-5, -8.2399820660e-6],
        [1.0693355483e-4, 5.6606161045e-5, 2.8698945012e-5, 1.4399044039e-5, 7.2057030412e-6, 3.6036054869e-6],
        [-7.9279687240e-5, -3.9131228358e-5, -1.9496951560e-5, -9.7396220392e-6, -4.8686244729e-6, -2.4340902096e-6],
    ];
    let points: [(f64, f64, f64); 3] = [(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)];
    let (mut w_inst_bank, mut w_op, mut w_op_bound, mut w_plant_ratio, mut w_dil, mut w_dil_bank) = (0.0f64, 0.0f64, 0.0f64, f64::INFINITY, 0.0f64, 0.0f64);
    let mut w_milli = f64::INFINITY;
    for (pi, &(kk, p, kap)) in points.iter().enumerate() {
        let s = source(kk);
        for (ni, &nf) in FRAME_LADDER.iter().enumerate() {
            let t = Ticks::new(&s, &edges_geo(nf, 0.0));
            let inst = two_sector_ticks(&t, p, kap, Order::ER, Order::RE, true, true).net_per_decay;
            let net = |rd: Rd| -> (f64, f64) {
                let (l, a) = (walk_sector(&t, p, kap, false, rd), walk_sector(&t, p, kap, true, rd));
                ((l.0 - a.0) / t.decays, (tb_bound(&l) + tb_bound(&a)) / t.decays)
            };
            let (c, cb) = net(Rd::Carrier);
            let (o, _) = net(Rd::Operator);
            let (pl, _) = net(Rd::OperatorWidthPlant);
            let (plm, _) = net(Rd::OperatorWidthPlantMilli);
            w_milli = w_milli.min((plm - c).abs() / cb);
            let dil = (walk_dilated(&t, p, kap, false) - walk_dilated(&t, p, kap, true)) / t.decays;
            assert!(c.to_bits() == inst.to_bits(), "the carrier form left the instrument's bits");
            w_inst_bank = w_inst_bank.max(((inst - banked3[pi][ni]) / banked3[pi][ni]).abs());
            w_op = w_op.max((o - c).abs() / cb);
            w_op_bound = w_op_bound.max(cb / c.abs());
            w_plant_ratio = w_plant_ratio.min((pl - c).abs() / cb);
            w_dil = w_dil.max(((dil - inst) / inst).abs());
            w_dil_bank = w_dil_bank.max(((dil - banked_dil[pi][ni]) / banked_dil[pi][ni]).abs());
            println!("  K {} p {} kappa {} n {}: banked {:+.10e}; instrument = carrier {:+.10e}; operator {:+.10e} (|op - carrier| {:.2e}, derived bound {:.2e}); plant - carrier {:.2e}; dilated {:+.10e}",
                kk, p, kap, nf, banked3[pi][ni], c, o, (o - c).abs(), cb, (pl - c).abs(), dil);
        }
    }
    println!("  worst: instrument against banked {:.2e} relative (printed to 11 figures); operator against carrier {:.3e} of the derived bound (largest bound {:.2e} relative); plant against carrier at least {:.3e} of the bound; dilated against the instrument {:.2e} relative (stake G3 bar 1.6e-8); dilated against the banked dilated {:.2e}",
        w_inst_bank, w_op, w_op_bound, w_plant_ratio, w_dil, w_dil_bank);
    println!("  the plant at 1e-3: against carrier at least {:.3e} of the derived bound over the 18 cases", w_milli);

    println!("=== G3, FRAME-DERIVE-1's A4 and A5 (p = 0.5, kappa = 0.0358, edges_tau(64)): banked A4 0.0; A5 -4.390388e-9 against +3.602721e-5");
    let t = Ticks::new(&s, &edges_tau(64.0, Z0, Z1));
    let mean = t.h.iter().sum::<f64>() / t.h.len() as f64;
    let flat = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: vec![mean; t.h.len()], decays: t.decays };
    let mut hr = t.h.clone();
    hr.reverse();
    let rev = Ticks { om: t.om.clone(), sv: t.sv.clone(), h: hr, decays: t.decays };
    for (rd, name) in forms4 {
        let net = |tt: &Ticks| -> (f64, f64) {
            let (l, a) = (walk_sector(tt, 0.5, 0.0358, false, rd), walk_sector(tt, 0.5, 0.0358, true, rd));
            ((l.0 - a.0) / tt.decays, (tb_bound(&l) + tb_bound(&a)) / tt.decays)
        };
        let ((fw, fb), (a4, a4b), (a5, a5b)) = (net(&t), net(&flat), net(&rev));
        println!("  {}: forward {:+.6e} (bound {:.2e}); A4 {:+e} (bound {:.2e}); A5 {:+.6e} (bound {:.2e})", name, fw, fb, a4, a4b, a5, a5b);
    }
}

fn plants() {
    println!("=== P1 a T-odd generator, t = 0.3 on sigma_y: |Theta U^-1 Theta^-1 - U| over every frame, at G3's three banked points and six rungs");
    let points: [(f64, f64, f64); 3] = [(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)];
    let (mut lo, mut hi, mut clean) = (f64::INFINITY, 0.0f64, 0.0f64);
    for &(kk, p, kap) in &points {
        let s = source(kk);
        let s2 = 2.0 * (p * (1.0 - p)).sqrt();
        let c2 = 2.0 * p - 1.0;
        let nrm = (1.0f64 + 0.09f64).sqrt();
        let (n_odd, n_even) = ([s2 / nrm, 0.3 / nrm, -c2 / nrm], [s2, 0.0, -c2]);
        for &nf in FRAME_LADDER.iter() {
            let tk = Ticks::new(&s, &edges_geo(nf, 0.0));
            let mut worst = 0.0f64;
            for k in 0..tk.h.len() {
                let theta = 0.5 * (-kap * tk.h[k]).exp().acos();
                let u = one_read::dilation(&one_read::pauli_dot(n_odd), theta);
                worst = worst.max(u.dag().conj().max_diff(&u));
                let ue = one_read::dilation(&one_read::pauli_dot(n_even), theta);
                clean = clean.max(ue.dag().conj().max_diff(&ue));
            }
            lo = lo.min(worst);
            hi = hi.max(worst);
        }
    }
    println!("  plant: the identity reads {:.3} to {:.3} over the 18 cases (record 0.10 to 0.41); clean (n_y = 0): {:.1e} (G6 (c), EXACT 0)", lo, hi, clean);

    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    println!("=== P7 the two-sector width doubled in the shared path (kappa = 2 x 0.0358), FRAME-WORDS-1's A_phys(10|01), K = {:.4}", kk);
    let s = source(kk);
    let rungs: Vec<(f64, Ticks)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, Ticks::new(&s, &edges_tau(n, Z0, Z1)))).collect();
    let f: Vec<f64> = rungs.iter().map(|(n, t)| SOURCE_SHARE * n * (trace_words(t, &[1, 0], 2.0 * 0.0358) - trace_words(t, &[0, 1], 2.0 * 0.0358)) / t.decays).collect();
    let a = 2.0 * f[2] - f[1];
    println!("  A_phys(10|01) at 2 kappa {:+.6e}; off +1.152116e-3 by {:.3e} relative (G2's bar 1e-4)", a, (a / 1.152116e-3 - 1.0).abs());

    println!("=== P8 at p = 1 the read damps the population, not the coherence (off the grid: K = 17, kappa = 0.7, 64 frames per Hubble time)");
    let s17 = source(17.0);
    let tk = Ticks::new(&s17, &edges_geo(64.0, 0.0));
    let run = |plant: bool, read_first: bool| -> f64 {
        let mut y = [N_EQ_PER_FLAVOUR, N_EQ_PER_FLAVOUR, 0.0];
        for k in 0..tk.h.len() {
            let e = (-0.7 * tk.h[k]).exp();
            let rd = |y: &mut [f64; 3]| if plant { plant_p8_read(y, e) } else { shared_read(y, 1.0, e) };
            if read_first {
                rd(&mut y);
                evolve(&mut y, tk.om[k], tk.sv[k]);
            } else {
                evolve(&mut y, tk.om[k], tk.sv[k]);
                rd(&mut y);
            }
        }
        y[0] + y[1] - 2.0 * N_EQ_PER_FLAVOUR
    };
    println!("  net per decay (ER - RE): clean {:.4e}, plant {:.4e} (the draft's Node port: 0, -3.388e-5)", (run(false, false) - run(false, true)) / tk.decays, (run(true, false) - run(true, true)) / tk.decays);

    println!("=== P10 the floor-2 width ramped by read moment, kappa (1 + 0.2 j/3) (off the grid: K = 17, p = 0.4, kappa = 0.05)");
    let r17: Vec<(f64, Ticks)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, Ticks::new(&s17, &edges_tau(3.0 * n, Z0, Z1)))).collect();
    for ramp in [0.0, 0.2] {
        let a = |j: usize, b: usize| -> f64 {
            let f: Vec<f64> = r17.iter().map(|(n, t)| SOURCE_SHARE * n * (trace16(t, j, b, 0.4, 0.05, ramp) - trace16(t, 3, 0, 0.4, 0.05, ramp)) / t.decays).collect();
            2.0 * f[2] - f[1]
        };
        let x = a(0, 0);
        let (mut worst, mut line) = (0.0f64, String::new());
        for b in 0..2 {
            for j in (0..4).rev() {
                let off = b as f64 + (3 - j) as f64 / 3.0;
                if off == 0.0 {
                    continue;
                }
                let r = a(j, b) / x;
                worst = worst.max((r / off - 1.0).abs());
                line += &format!(" {:.3}:{:.5}", off, r);
            }
        }
        println!("  ramp {}: unit X {:+.4e}; excess/unit by offset{}; worst departure {:.3} % (R1's bar 0.2 %; the draft's Node port: 0.107 % clean, 98.857 % planted)", ramp, x, line, 100.0 * worst);
    }
}

// =====================================================================================================================
// RUN_PLAN harnesses (conformance/omega/one_read1/RUN_PLAN.md): the referee's side of floors 2 and 3's sweep rows, one grid point per
// call. A point on the stake's staked grid (section 7) or a G7 edge row is refused without `--staked`: no staked row is read before its
// tier is certified. Every read through the shared path: the carrier form (`apply_sector`, the instrument's order) and the operator
// form (`bloch`) beside it.
// =====================================================================================================================
fn staked_ok() -> bool {
    std::env::args().any(|a| a == "--staked")
}
fn in_set(x: f64, set: &[f64]) -> bool {
    set.iter().any(|v| x == *v)
}
fn refuse_on_grid(name: &str, on: bool) {
    if on && !staked_ok() {
        eprintln!("{}: the point is on the stake's grid or a gate edge; refused without --staked (RUN_PLAN.md)", name);
        std::process::exit(3);
    }
}
fn arg_f(i: usize) -> f64 {
    std::env::args().nth(i).unwrap_or_else(|| panic!("argument {} missing", i)).parse().expect("a number")
}
const GRID_P: [f64; 6] = [0.05, 0.15, 0.3, 0.5, 0.7, 0.85];
const GRID_KAPPA2: [f64; 3] = [0.00895, 0.0358, 0.1432];
const GRID_KAPPA3: [f64; 3] = [0.5, 1.0, 3.0];
const GRID_K3: [f64; 3] = [10.0, 30.0, 100.0];

/// R1 and section 8's unit `X` at one floor-2 point: the eight read moments' excess over the unit, FRAME-SIXTEEN-1's rungs 32, 64, 128
/// (`edges_tau(3n)`), `K` the record's washout unless given. Prints both forms, the worst departure from the offsets and `|X|`.
fn r1_point(p: f64, kap: f64, kk: f64) {
    let s = source(kk);
    let rungs: Vec<(f64, Ticks)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1)))).collect();
    println!("=== R1 at p = {}, kappa = {}, K = {:.6} (rungs 32, 64, 128): excess over the unit at the eight read moments", p, kap, kk);
    for (rd, name) in [(Rd::Carrier, "carrier (apply_sector)"), (Rd::Operator, "operator (bloch)")] {
        let refs: Vec<f64> = rungs.iter().map(|(_, t)| walk16(t, 3, 0, p, kap, rd).0).collect();
        let a = |j: usize, b: usize| -> f64 {
            let f: Vec<f64> = rungs.iter().enumerate().map(|(i, (n, t))| SOURCE_SHARE * n * (walk16(t, j, b, p, kap, rd).0 - refs[i]) / t.decays).collect();
            2.0 * f[2] - f[1]
        };
        let x = a(0, 0);
        let (mut worst, mut line) = (0.0f64, String::new());
        for b in 0..2 {
            for j in (0..4).rev() {
                let off = b as f64 + (3 - j) as f64 / 3.0;
                let v = a(j, b);
                if off == 0.0 {
                    line += &format!(" 0:{:+.3e}", v);
                    continue;
                }
                let r = v / x;
                worst = worst.max((r / off - 1.0).abs());
                line += &format!(" {:.4}:{:.7}", off, r);
            }
        }
        println!("  {}: unit X {:+.9e} (|X| > 1e-12: {}); excess/unit by offset{}; worst departure {:.4} % (bar 0.2 %)", name, x, x.abs() > 1e-12, line, 100.0 * worst);
    }
}

/// G3, G7's `p` edges and section 8's excess at one floor-3 point: the net per decay (ER against RE) at every rung of the frame ladder
/// (`edges_geo(n)`), through the instrument (`two_sector_ticks`), the carrier form, the operator form with its derived bound, and the
/// dilated walk; the excess coefficient `lim n x net` by the record's own extrapolation (`bias_scan`'s `a_lim`: `2 f(512) - f(256)`).
fn excess_point(kk: f64, p: f64, kap: f64) {
    let s = source(kk);
    println!("=== excess at K = {}, p = {}, kappa = {}: net per decay over FRAME_LADDER", kk, p, kap);
    let (mut c_inst, mut c_op, mut c_dil) = (vec![], vec![], vec![]);
    for &nf in FRAME_LADDER.iter() {
        let t = Ticks::new(&s, &edges_geo(nf, 0.0));
        let inst = two_sector_ticks(&t, p, kap, Order::ER, Order::RE, true, true).net_per_decay;
        let net = |rd: Rd| -> (f64, f64) {
            let (l, a) = (walk_sector(&t, p, kap, false, rd), walk_sector(&t, p, kap, true, rd));
            ((l.0 - a.0) / t.decays, (tb_bound(&l) + tb_bound(&a)) / t.decays)
        };
        let (c, cb) = net(Rd::Carrier);
        let (o, _) = net(Rd::Operator);
        let dil = (walk_dilated(&t, p, kap, false) - walk_dilated(&t, p, kap, true)) / t.decays;
        println!("  n {}: instrument {:+.12e}; carrier bits equal: {}; operator {:+.12e} (|op - carrier| {:.2e}, bound {:.2e}); dilated {:+.12e} (against the instrument {:.2e} relative)",
            nf, inst, c.to_bits() == inst.to_bits(), o, (o - c).abs(), cb, dil, if inst != 0.0 { ((dil - inst) / inst).abs() } else { (dil - inst).abs() });
        c_inst.push(nf * inst);
        c_op.push(nf * o);
        c_dil.push(nf * dil);
    }
    // the record's own extrapolation: two_sector.rs `bias_scan`'s `a_lim`, R = 2 f(n) - f(n/2) on f = n x net, the last rungs 256, 512;
    // its error |R(512) - R(256)|
    let r = |v: &[f64]| (2.0 * v[5] - v[4], ((2.0 * v[5] - v[4]) - (2.0 * v[4] - v[3])).abs());
    let rec = bias_scan(&s, p, &[kap], &FRAME_LADDER)[0].a_lim;
    let ((ri, ei), (ro, eo), (rd, ed)) = (r(&c_inst), r(&c_op), r(&c_dil));
    println!("  lim n x net (bias_scan's a_lim, R = 2 f(512) - f(256)): record's function {:+.10e}; instrument {:+.10e} (err {:.2e}; bits equal to the record's: {}); operator {:+.10e} (err {:.2e}); dilated {:+.10e} (err {:.2e})",
        rec, ri, ei, ri.to_bits() == rec.to_bits(), ro, eo, rd, ed);
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    match args.get(1).map(|s| s.as_str()).unwrap_or("all") {
        "g0" => {
            let ok = g0();
            println!("REFEREE GATES (two-sector g0): {}", if ok { "PASS" } else { "RED" });
        }
        "plants" => plants(),
        "exact" => {
            exact_rows();
        }
        "records" => records(),
        "r1" => {
            let (p, kap) = (arg_f(2), arg_f(3));
            let kk = match std::env::args().nth(4).filter(|a| a != "--staked") {
                Some(x) => x.parse().expect("K"),
                None => washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap(),
            };
            refuse_on_grid("r1", in_set(p, &GRID_P) && in_set(kap, &GRID_KAPPA2));
            r1_point(p, kap, kk);
        }
        "excess" => {
            let (kk, p, kap) = (arg_f(2), arg_f(3), arg_f(4));
            refuse_on_grid("excess", (in_set(p, &GRID_P) || p == 0.0 || p == 1.0) && in_set(kap, &GRID_KAPPA3) && in_set(kk, &GRID_K3));
            excess_point(kk, p, kap);
        }
        _ => {
            let ok = g0();
            println!("REFEREE GATES (two-sector g0): {}", if ok { "PASS" } else { "RED" });
            exact_rows();
            plants();
        }
    }
    let _ = CMat::zeros(1);
}

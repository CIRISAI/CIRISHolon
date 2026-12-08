//! ONE-READ-1, the referee's two-sector half (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07): G0 (ii) for the two-sector
//! copies of the read, and the landing values of plants P1, P7, P8, P10. The flavour half is `holon-closure/examples/one_read1.rs`.
//!
//!     one_read1_baryo g0       sector_walk's readop (through `Ticks`), frame_sixteen's and frame_words' trace reads (text-pinned copies),
//!                              walk.rs's rop (an extra copy, reported) against the shared path
//!     one_read1_baryo exact    the stake's EXACT rows on this carrier (G2's offset-1 equality, G3's A4, G7's p edges)
//!     one_read1_baryo plants   P1, P7, P8, P10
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
        _ => {
            let ok = g0();
            println!("REFEREE GATES (two-sector g0): {}", if ok { "PASS" } else { "RED" });
            exact_rows();
            plants();
        }
    }
    let _ = CMat::zeros(1);
}

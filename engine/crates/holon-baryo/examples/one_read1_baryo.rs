//! ONE-READ-1, the referee's two-sector half (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07): G0 (ii) for the two-sector
//! copies of the read, and the landing values of plants P1, P7, P8, P10. The flavour half is `holon-closure/examples/one_read1.rs`.
//!
//!     one_read1_baryo g0       sector_walk's readop (through `Ticks`), frame_sixteen's and frame_words' trace reads (text-pinned copies),
//!                              walk.rs's rop (an extra copy, reported) against the shared path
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

/// The read through the shared path on a sector state `(A, B, X)`, axis from `p`, width `e`.
fn shared_read(y: &mut [f64; 3], p: f64, e: f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let b = one_read::bloch([s2, 0.0, -c2], e);
    let half = 0.5 * (y[0] + y[1]);
    let u = one_read::read_bloch(&b, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
    *y = [half + u[2], half - u[2], u[0]];
}

/// The plant of P8: at `p = 1` the read keeps the coherence and damps the population difference (axis `x`).
fn plant_p8_read(y: &mut [f64; 3], e: f64) {
    let b = one_read::bloch([1.0, 0.0, 0.0], e);
    let half = 0.5 * (y[0] + y[1]);
    let u = one_read::read_bloch(&b, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
    *y = [half + u[2], half - u[2], u[0]];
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
    let mut ws = 0.0f64;
    for _ in 0..1000 {
        let p = 0.02 + 0.96 * rng.next();
        let kappa = 3.0 * rng.next();
        let t = Ticks { om: (0..3).map(|_| rng.next()).collect(), sv: (0..3).map(|_| 0.3 * rng.next()).collect(), h: (0..3).map(|_| rng.next()).collect(), decays: 1.0 };
        for (order, read_first) in [(Order::ER, false), (Order::RE, true)] {
            let rec = sector_walk(&t, p, kappa, order, true, true).state;
            let mut y = [N_EQ_PER_FLAVOUR, N_EQ_PER_FLAVOUR, 0.0];
            for k in 0..3 {
                let e = (-kappa * t.h[k]).exp();
                if read_first {
                    shared_read(&mut y, p, e);
                    evolve(&mut y, t.om[k], t.sv[k]);
                } else {
                    evolve(&mut y, t.om[k], t.sv[k]);
                    shared_read(&mut y, p, e);
                }
            }
            for q in 0..3 {
                ws = ws.max((rec[q] - y[q]).abs());
            }
        }
    }
    println!("  sector_walk readop (three frames, ER and RE): worst {:.3e} (bar 1e-15)", ws);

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
    let (mut wfs, mut wwk) = (0.0f64, 0.0f64);
    for _ in 0..1000 {
        let y0 = [rng.next(), rng.next(), rng.next() - 0.5];
        let hh = 3.0 * rng.next();
        // frame_sixteen and frame_words: P = 0.5, KAPPA = 0.0358 (their constants)
        let (mut a, mut b) = (y0, y0);
        copy(&mut a, 0.5, 0.0358, hh);
        shared_read(&mut b, 0.5, (-0.0358 * hh).exp());
        for q in 0..3 {
            wfs = wfs.max((a[q] - b[q]).abs());
        }
        // walk.rs: any p, any kap
        let (p, kap) = (0.02 + 0.96 * rng.next(), 3.0 * rng.next());
        let (mut a, mut b) = (y0, y0);
        copy(&mut a, p, kap, hh);
        shared_read(&mut b, p, (-kap * hh).exp());
        for q in 0..3 {
            wwk = wwk.max((a[q] - b[q]).abs());
        }
    }
    println!("  frame_sixteen and frame_words read (P = 0.5, KAPPA = 0.0358): worst {:.3e}; walk.rs rop (reported, not in the stake's list): worst {:.3e} (bar 1e-15)", wfs, wwk);
    gate("G0 (ii) [two-sector copies]", ws <= 1e-15 && pin_fs && pin_fw && wfs <= 1e-15)
}

/// frame_sixteen's trace through the shared path, with the read width at moment `j` multiplied by `1 + ramp j/3` (P10's plant).
fn trace16(t: &Ticks, j: usize, b: usize, p: f64, kap: f64, ramp: f64) -> f64 {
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
                shared_read(&mut y, p, e_of(w));
            }
            evolve(&mut y, t.om[k + i], t.sv[k + i]);
        }
        if at == q {
            shared_read(&mut y, p, e_of(w));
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
        _ => {
            let ok = g0();
            println!("REFEREE GATES (two-sector g0): {}", if ok { "PASS" } else { "RED" });
            plants();
        }
    }
    let _ = CMat::zeros(1);
}

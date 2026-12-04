//! HELD-READS-1, the tick rows: gates G2 and G8, conjecture C3, plant (viii). Stake `conformance/omega/HELD_READS1_STAKE.md`, sections 2 to 7.
//! This example lives in `holon-baryo` because `holon-closure` has no path to the two-sector walk (the dependency runs the other way);
//! `held_reads1` in `holon-closure` runs the spinor and flavour rows and points here for the tick rows.
//! Usage: `held_ticks1` (G2, G8, C3 rows) | `held_ticks1 plant viii`.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// FRAME-SIXTEEN-1's `trace`, copied unchanged (the reference for G2 and G8).
fn old_sixteen(t: &Ticks, j: usize, b: usize) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let width = |k: usize| -> f64 { if k < m { t.h[k..(k + 3).min(m)].iter().sum() } else { 0.0 } };
    let mut y = [eq, eq, 0.0f64];
    let read = |y: &mut [f64; 3], hh: f64| {
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-KAPPA * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let mut k = 0;
    while k < m {
        let q = 3.min(m - k);
        let w = width(k + 3 * b);
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                read(&mut y, w);
            }
            y[0] = eq + (y[0] - eq) * (-t.om[k + i]).exp() + t.sv[k + i];
            y[2] *= (-0.5 * t.om[k + i]).exp();
        }
        if at == q {
            read(&mut y, w);
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

/// FRAME-THIRDS-1's `trace`, copied unchanged.
fn old_thirds(t: &Ticks, parts: usize, j: usize) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let mut y = [eq, eq, 0.0f64];
    let read = |y: &mut [f64; 3], hh: f64| {
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-KAPPA * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let mut k = 0;
    while k < m {
        let q = parts.min(m - k);
        let width: f64 = t.h[k..k + q].iter().sum();
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                read(&mut y, width);
            }
            y[0] = eq + (y[0] - eq) * (-t.om[k + i]).exp() + t.sv[k + i];
            y[2] *= (-0.5 * t.om[k + i]).exp();
        }
        if at == q {
            read(&mut y, width);
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

/// G8's hand-built reference: the tick history written out frame by frame as lists, the width of the frame `b` ahead taken as the sum of
/// the `parts` ticks starting at `k + parts * b` (G8's rule, `width = k + parts * b`), no use of `trace_pb`.
fn hand(t: &Ticks, parts: usize, j: usize, b: usize) -> f64 {
    let (s2, c2) = (2.0 * (P * (1.0 - P)).sqrt(), 2.0 * P - 1.0);
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let frames: Vec<Vec<usize>> = (0..m).step_by(parts).map(|k| (k..(k + parts).min(m)).collect()).collect();
    let mut y = [eq, eq, 0.0f64];
    for fr in &frames {
        let k0 = fr[0];
        let ahead = k0 + parts * b;
        let w: f64 = if ahead < m { (ahead..(ahead + parts).min(m)).map(|i| t.h[i]).sum() } else { 0.0 };
        let at = j.min(fr.len());
        let mut steps: Vec<Option<usize>> = Vec::new();
        for (pos, &tick) in fr.iter().enumerate() {
            if pos == at {
                steps.push(None);
            }
            steps.push(Some(tick));
        }
        if at == fr.len() {
            steps.push(None);
        }
        for s in steps {
            match s {
                None => {
                    let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
                    let f = ((-KAPPA * w).exp() - 1.0) * c;
                    y[0] += f * s2;
                    y[1] += f * (-s2);
                    y[2] += f * c2;
                }
                Some(i) => {
                    y[0] = eq + (y[0] - eq) * (-t.om[i]).exp() + t.sv[i];
                    y[2] *= (-0.5 * t.om[i]).exp();
                }
            }
        }
    }
    y[0] + y[1] - 2.0 * eq
}

/// A deterministic 12-tick history (no randomness, no data file).
fn twelve() -> Ticks {
    let n = 12;
    let om: Vec<f64> = (0..n).map(|i| 0.05 + 0.021 * i as f64).collect();
    let sv: Vec<f64> = (0..n).map(|i| 0.01 * (1.0 + (i as f64 * 0.7).sin().abs())).collect();
    let h: Vec<f64> = (0..n).map(|i| 0.30 + 0.07 * i as f64 + 0.01 * ((i * i) % 5) as f64).collect();
    Ticks { om, sv, h, decays: 1.0 }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let t0 = std::time::Instant::now();
    let plant8 = args.len() >= 2 && args[0] == "plant" && args[1] == "viii";
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);

    // ---- G8 first (a gate): the width rule
    let t12 = twelve();
    let mut g8 = 0.0f64;
    let mut g8_old = 0.0f64;
    for j in 0..=2 {
        let a = if plant8 { trace_pb_stride(&t12, 2, j, 1, 3) } else { trace_pb(&t12, 2, j, 1) };
        g8 = g8.max((a - hand(&t12, 2, j, 1)).abs());
    }
    let rung = Ticks::new(&s, &edges_tau(3.0 * 32.0, Z0, Z1));
    for b in 0..2 {
        for j in 0..=3 {
            let a = trace_pb(&rung, 3, j, b);
            g8_old = g8_old.max((a - old_sixteen(&rung, j, b)).abs());
        }
    }
    for j in 0..=3 {
        g8_old = g8_old.max((trace_pb(&rung, 3, j, 0) - old_thirds(&rung, 3, j)).abs());
    }
    let g8_ok = g8 < 1e-12 && g8_old < 1e-12;
    println!("=== G8 tick width rule: trace_pb(t,2,j,1) against the hand-built 12-tick history{}: {:.3e}; trace_pb(t,3,j,b) against the two old functions, b = 0, 1: {:.3e}  ({})",
        if plant8 { " [PLANT (viii): width stride 3 with parts = 2]" } else { "" }, g8, g8_old, if g8_ok { "green" } else { "RED" });
    if plant8 {
        println!("plant (viii): G8 {}", if !g8_ok { "moved (RED): convicted" } else { "did NOT move: NOT convicted" });
        println!("seconds: {:.1}", t0.elapsed().as_secs_f64());
        return;
    }

    // ---- ladder helpers
    let ladder_ticks = |parts: usize| -> Vec<(f64, Ticks)> { LADDER.iter().map(|&n| (n, Ticks::new(&s, &edges_tau(parts as f64 * n, Z0, Z1)))).collect() };
    // nesting (FRAME-THIRDS-1's requirement)
    let mut nest_ok = true;
    for parts in [2usize, 3, 4, 5, 6] {
        for &n in &LADDER {
            let (c, f) = (edges_tau(n, Z0, Z1), edges_tau(parts as f64 * n, Z0, Z1));
            for (i, e) in c.iter().enumerate().take(c.len() - 1) {
                if (f[parts * i] / e - 1.0).abs() >= 1e-12 {
                    nest_ok = false;
                }
            }
        }
    }
    // A(j, b | reference) by Richardson on the ladder
    let a_of = |rungs: &Vec<(f64, Ticks)>, parts: usize, j: usize, b: usize, rj: usize, rb: usize| -> f64 {
        let f: Vec<f64> = rungs.iter().map(|(n, t)| SOURCE_SHARE * n * (trace_pb(t, parts, j, b) - trace_pb(t, parts, rj, rb)) / t.decays).collect();
        2.0 * f[2] - f[1]
    };

    // ---- G2 ticks
    let r3 = ladder_ticks(3);
    let x = a_of(&r3, 3, 0, 0, 3, 0);
    let want16 = ["0.33330", "0.66664", "1.00000", "1.33330", "1.66650", "1.99960"];
    let mut g2a = true;
    let mut got16 = Vec::new();
    for (idx, (b, j)) in [(0usize, 2usize), (0, 1), (0, 0), (1, 2), (1, 1), (1, 0)].iter().enumerate() {
        let r = a_of(&r3, 3, *j, *b, 3, 0) / x;
        let sref = format!("{:.5}", r);
        got16.push(sref.clone());
        g2a &= sref == want16[idx];
    }
    let same = ((a_of(&r3, 3, 0, 0, 3, 0) - a_of(&r3, 3, 3, 1, 3, 0)) / x).abs();
    let g2a = g2a && same < 1e-9;
    println!("=== G2 ticks, FRAME-SIXTEEN-1 S1: offsets 1/3 .. 2 (b = 0, j = 2,1,0; b = 1, j = 2,1,0): {}  want {}; offset-1 sectors differ by {:.3e} of X  ({})",
        got16.join(" "), want16.join(" "), same, if g2a { "green" } else { "RED" });
    // FRAME-THIRDS-1
    let thirds = |parts: usize| -> (f64, Vec<f64>) {
        let rr = ladder_ticks(parts);
        let full = a_of(&rr, parts, parts, 0, 0, 0);
        (full, (1..parts).map(|j| a_of(&rr, parts, j, 0, 0, 0) / full).collect())
    };
    let (full3, f3) = thirds(3);
    let (_full2, f2) = thirds(2);
    let (s3a, s3b, s2a) = (format!("{:.5}", f3[0]), format!("{:.5}", f3[1]), format!("{:.5}", f2[0]));
    let g2b = s3a == "0.33336" && s3b == "0.66670" && format!("{:.6e}", full3) == "1.152116e-3" && s2a == "0.50003" && nest_ok;
    println!("=== G2 ticks, FRAME-THIRDS-1: parts = 3: {} {} (want 0.33336 0.66670); A(3|0) = {:.6e} (want 1.152116e-3); parts = 2: {} (want 0.50003); edges nest: {}  ({})",
        s3a, s3b, full3, s2a, nest_ok, if g2b { "green" } else { "RED" });
    let gates_ok = g2a && g2b && g8_ok;
    println!("=== tick gates: {}", if gates_ok { "all green" } else { "RED: B0, no tick row is read" });
    if !gates_ok {
        println!("seconds: {:.1}", t0.elapsed().as_secs_f64());
        return;
    }

    // ---- C3 and the reported cells
    println!("=== tick rows (column 1, charge Q = b - j/parts): r = A(j, b | end)/X against the offset o = b + (parts - j)/parts; Q = o - 1");
    let mut c3_ok = true;
    let cells: Vec<(usize, usize, bool)> = vec![(0, 2, true), (0, 4, true), (0, 5, true), (0, 6, true), (1, 3, true), (1, 2, false), (1, 4, false), (1, 5, false), (1, 6, false), (2, 2, false), (2, 3, false), (2, 4, false), (2, 5, false), (2, 6, false)];
    for (b, parts, staked) in cells {
        let rr = ladder_ticks(parts);
        let x = a_of(&rr, parts, 0, 0, parts, 0);
        let mut worst = 0.0f64;
        let mut line = String::new();
        for j in 0..parts {
            let o = b as f64 + (parts - j) as f64 / parts as f64;
            let r = a_of(&rr, parts, j, b, parts, 0) / x;
            let dev = (r / o - 1.0).abs() * 100.0;
            worst = worst.max(dev);
            line.push_str(&format!(" j={}: r {:.5} o {:.5} Q {:+.4} ({:.3} %);", j, r, o, o - 1.0, dev));
        }
        let ok = worst < 0.2;
        if staked {
            c3_ok &= ok;
        }
        println!("  b = {}, parts = {} [{}]: worst {:.3} %  ({}){}", b, parts, if staked { "C3 staked" } else { "reported, UNKNOWN" }, worst, if ok { "within 0.2 %" } else { "outside 0.2 %" }, line);
    }
    println!("=== C3 the tick charges are b - j/parts (cells b = 0 parts 2,4,5,6; b = 1 parts 3): {}", if c3_ok { "MET" } else { "NOT MET" });
    println!("seconds: {:.1}", t0.elapsed().as_secs_f64());
}

// The tick trace is kept here, not in the library: `cosmos.frame` certifies `walk.rs` and `lib.rs` byte for byte.
/// HELD-READS-1 (`conformance/omega/HELD_READS1_STAKE.md`, section 3): the merge of FRAME-SIXTEEN-1's `trace(t, j, b)` and FRAME-THIRDS-1's `trace(t, parts, j)`.
/// Trace of the excess at the end, for a read after `j` of each frame's `parts` ticks, the read taking the width of the frame `b` frames ahead
/// (the `parts` ticks starting `parts * b` ticks on; `0` past the end). `b = 0` is FRAME-THIRDS-1's own-frame width, `parts = 3` is FRAME-SIXTEEN-1's.
pub fn trace_pb(t: &holon_baryo::two_sector::Ticks, parts: usize, j: usize, b: usize) -> f64 {
    trace_pb_stride(t, parts, j, b, parts)
}

/// `trace_pb` with the width stride made explicit: the width is read `stride * b` ticks ahead. `stride = parts` is the rule (G8);
/// `stride = 3` with `parts != 3` is HELD-READS-1 plant (viii).
pub fn trace_pb_stride(t: &holon_baryo::two_sector::Ticks, parts: usize, j: usize, b: usize, stride: usize) -> f64 {
    const KAPPA: f64 = 0.0358;
    const P: f64 = 0.5;
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = holon_baryo::two_sector::N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let width = |k: usize| -> f64 {
        if k < m {
            t.h[k..(k + parts).min(m)].iter().sum()
        } else {
            0.0
        }
    };
    let mut y = [eq, eq, 0.0f64];
    let read = |y: &mut [f64; 3], hh: f64| {
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-KAPPA * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let mut k = 0;
    while k < m {
        let q = parts.min(m - k);
        let w = width(k + stride * b);
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                read(&mut y, w);
            }
            y[0] = eq + (y[0] - eq) * (-t.om[k + i]).exp() + t.sv[k + i];
            y[2] *= (-0.5 * t.om[k + i]).exp();
        }
        if at == q {
            read(&mut y, w);
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

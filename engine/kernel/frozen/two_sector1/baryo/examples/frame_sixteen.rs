//! FRAME-SIXTEEN-1: the sixteen from the word. Stake `conformance/omega/FRAME_SIXTEEN1_STAKE.md`.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// Trace of the excess at the end: read after `j` of each frame's three sub-steps, with the width of the frame `b` ahead (0 past the end).
fn trace(t: &Ticks, j: usize, b: usize) -> f64 {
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

fn main() {
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);
    let rungs: Vec<(f64, Ticks)> = LADDER.iter().map(|&n| (n, Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1)))).collect();
    let a = |j: usize, b: usize| -> f64 {
        let f: Vec<f64> = rungs.iter().map(|(n, t)| SOURCE_SHARE * n * (trace(t, j, b) - trace(t, 3, 0)) / t.decays).collect();
        2.0 * f[2] - f[1]
    };
    println!("=== S1. K = {:.4}, kappa = {}", kk, KAPPA);
    let x = a(0, 0);
    println!("unit X = A((0,0) | (0,3)) = {:+.6e}", x);
    let mut s1 = true;
    for b in 0..2 {
        for j in (0..4).rev() {
            let o = b as f64 + (3 - j) as f64 / 3.0;
            let r = a(j, b) / x;
            let off = if o > 0.0 { (r / o - 1.0) * 100.0 } else { r };
            if (o > 0.0 && off.abs() > 0.2) || (o == 0.0 && r.abs() > 1e-9) {
                s1 = false;
            }
            println!("  b = {}, j = {}: offset {:.4}, excess over X = {:+.5}, charge o - 1 = {:+.4}  (off by {:+.3}{})", b, j, o, r, o - 1.0, off, if o > 0.0 { " %" } else { "" });
        }
    }
    let same = ((a(0, 0) - a(3, 1)) / x).abs();
    println!("  the two sectors at offset 1 differ by {:.3e} of X ({})", same, if same < 1e-9 { "pass" } else { "FAIL" });
    println!("  S1: {}", if s1 && same < 1e-9 { "holds" } else { "FAILS" });

    println!("\n=== S2. five signs, even parity (values in sixths)");
    let table = |even: bool| -> Vec<(i32, i32, i32, usize, i32)> {
        let mut v = Vec::new();
        for bits in 0..32u32 {
            let sg: Vec<i32> = (0..5).map(|i| if bits >> i & 1 == 1 { -1 } else { 1 }).collect();
            let minus = sg.iter().filter(|x| **x < 0).count();
            if (minus % 2 == 0) != even {
                continue;
            }
            let (w1, w2) = (sg[3], sg[4]);
            let q6 = 3 * w1 + (sg[0] + sg[1] + sg[2]); // 6 Q = 6 (w1/2) + 6 (sum s/2)/3
            let t6 = 3 * (w1 - w2) / 2; // 6 T3 = 6 (w1 - w2)/4
            let k = sg[..3].iter().filter(|x| **x < 0).count();
            v.push((q6, t6, q6 - t6, k, (w1 + 1) / 2));
        }
        v
    };
    let multiset = |v: &Vec<(i32, i32, i32, usize, i32)>| -> Vec<(i32, i32)> {
        let mut m: Vec<(i32, i32)> = v.iter().map(|e| (e.1, e.2)).collect();
        m.sort();
        m
    };
    let mut want: Vec<(i32, i32)> = Vec::new();
    for _ in 0..3 {
        want.extend([(3, 1), (-3, 1), (0, -4), (0, 2)]);
    }
    want.extend([(3, -3), (-3, -3), (0, 6), (0, 0)]);
    want.sort();
    let v = table(true);
    let ok_set = multiset(&v) == want;
    println!("16 words: {}; (T3, Y) multiset is one generation's: {}", v.len(), if ok_set { "yes" } else { "NO" });
    for b in [0, 1] {
        let c: Vec<usize> = (0..4).map(|k| v.iter().filter(|e| e.4 == b && e.3 == k).count()).collect();
        let q: Vec<String> = (0..4).map(|k| v.iter().find(|e| e.4 == b && e.3 == k).map(|e| format!("{}/6", e.0)).unwrap()).collect();
        println!("  b = {}: multiplicity by k = {:?}, Q = {:?}", b, c, q);
    }
    let sums = [
        v.iter().map(|e| e.0).sum::<i32>(),
        v.iter().map(|e| e.2).sum::<i32>(),
        v.iter().map(|e| e.2 * e.2 * e.2).sum::<i32>(),
        v.iter().filter(|e| e.1 != 0).map(|e| e.2).sum::<i32>(),
        v.iter().filter(|e| e.3 == 1 || e.3 == 2).map(|e| e.2).sum::<i32>(),
    ];
    println!("  sums (Q; Y; Y^3; Y over doublets; Y over coloured), in sixths and 216ths: {:?}  ({})", sums, if sums.iter().all(|x| *x == 0) { "all zero" } else { "NOT zero" });
    println!("  plant, odd parity: multiset is one generation's: {}", if multiset(&table(false)) == want { "yes (plant NOT convicted)" } else { "no (convicted)" });
    println!("  S2: {}", if ok_set && sums.iter().all(|x| *x == 0) { "holds" } else { "FAILS" });

    println!("\n=== S3. the double-beta mass (meV)");
    let (m1, m2, m3, s12, s13) = (2.2404f64, 8.94f64, 50.18f64, 0.307f64, 0.0220f64);
    let (t1, t2, t3) = ((1.0 - s12) * (1.0 - s13) * m1, s12 * (1.0 - s13) * m2, s13 * m3);
    let max = t1 + t2 + t3;
    let big = t1.max(t2).max(t3);
    let min = (2.0 * big - max).max(0.0);
    println!("terms {:.4}, {:.4}, {:.4}; m_bb between {:.4} and {:.4}  ({})", t1, t2, t3, min, max, if max < 6.0 && min < 1.0 { "as staked" } else { "NOT as staked" });
}

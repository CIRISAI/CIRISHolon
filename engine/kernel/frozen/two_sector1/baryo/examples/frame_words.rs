//! FRAME-WORDS-1: the read schedule as a word of bits. Stake `conformance/omega/FRAME_WORDS1_STAKE.md`.
//! After travel `k` the sector is read with the mean of `h[k + j]` over the set bits `j` of its word (0 past the end); the all-zero word is no read.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// The trace of the excess over equilibrium at the end of the walk, for one word.
fn trace(t: &Ticks, word: &[u8]) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let set: Vec<usize> = word.iter().enumerate().filter(|(_, &b)| b == 1).map(|(j, _)| j).collect();
    let mut y = [eq, eq, 0.0f64];
    for k in 0..m {
        y[0] = eq + (y[0] - eq) * (-t.om[k]).exp() + t.sv[k];
        y[2] *= (-0.5 * t.om[k]).exp();
        if !set.is_empty() {
            let hh = set.iter().map(|&j| if k + j < m { t.h[k + j] } else { 0.0 }).sum::<f64>() / set.len() as f64;
            let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
            let f = ((-KAPPA * hh).exp() - 1.0) * c;
            for j in 0..3 {
                y[j] += f * vec3[j];
            }
        }
    }
    y[0] + y[1] - 2.0 * eq
}

fn bits(s: &str) -> Vec<u8> {
    s.bytes().map(|b| b - b'0').collect()
}

fn main() {
    let k = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(k);
    let rungs: Vec<(f64, Ticks)> = LADDER.iter().map(|&n| (n, Ticks::new(&s, &edges_tau(n, Z0, Z1)))).collect();
    // n x net per decay x SOURCE_SHARE on each rung, and the Richardson value on the last two
    let a = |lep: &str, anti: &str| -> ([f64; 3], f64) {
        let mut f = [0.0; 3];
        for (i, (n, t)) in rungs.iter().enumerate() {
            f[i] = SOURCE_SHARE * n * (trace(t, &bits(lep)) - trace(t, &bits(anti))) / t.decays;
        }
        (f, 2.0 * f[2] - f[1])
    };
    let (_, x) = a("10", "01");
    println!("K = {:.4}, kappa = {}, plant 10|01: A_phys = {:+.6e} (FRAME-CHECKS-1: +1.152116e-3): {}", k, KAPPA, x, if (x / 1.152116e-3 - 1.0).abs() < 1e-4 { "pass" } else { "FAIL" });
    let (n128, t128) = &rungs[2];
    let per_decay_ref = (trace(t128, &bits("10")) - trace(t128, &bits("01"))) / t128.decays;
    println!("net per decay of 10|01 at rung {}: {:+.6e}", n128, per_decay_ref);

    println!("\n=== A: lepton | antilepton, two bits each");
    println!("word    n*net/2 at 32      at 64        at 128       128/64   Richardson     over 10|01   net per decay at 128 over 10|01's");
    let two = ["00", "10", "01", "11"];
    for l in two {
        for r in two {
            let (f, ri) = a(l, r);
            let pd = (trace(t128, &bits(l)) - trace(t128, &bits(r))) / t128.decays;
            println!("{}|{}  {:+.5e}  {:+.5e}  {:+.5e}  {:>7.4}  {:+.6e}  {:+.6}   {:+.4e}",
                l, r, f[0], f[1], f[2], if f[1] != 0.0 { f[2] / f[1] } else { f64::NAN }, ri, ri / x, pd / per_decay_ref);
        }
    }

    println!("\n=== B: four bits, one sector, against the antilepton at 1000");
    let (_, x1) = a("1000", "0100");
    let unit = -x1; // the excess of lepton 0100 over antilepton 1000 is a(0100, 1000) = -a(1000, 0100)
    println!("X' = A(0100 | 1000) = {:+.6e}", unit);
    for (w, off) in [("1000", 0.0), ("0100", 1.0), ("0010", 2.0), ("0001", 3.0), ("1100", 0.5), ("1001", 1.5), ("0110", 1.5), ("1111", 1.5)] {
        let (f, ri) = a(w, "1000");
        println!("{}  mean offset {:<4}  rungs {:+.5e} {:+.5e} {:+.5e}  Richardson {:+.6e}  over X' = {:+.5}  line says {:+.2}  off by {:+.2} %",
            w, off, f[0], f[1], f[2], ri, ri / unit, off, if off != 0.0 { (ri / unit / off - 1.0) * 100.0 } else { 0.0 });
    }
}

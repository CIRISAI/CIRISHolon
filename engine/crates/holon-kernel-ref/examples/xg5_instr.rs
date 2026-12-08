//! SPEC_S1X XG5, the instrument's side: DRIFT-1's own `drift::exact_run` (the frozen crate), called through `par_map`, timed in beats
//! a second. The pinned workload: 2^16 momenta drawn from seed 0x5358_2027 (L1's generator; `n` in `[-pi, pi]^3`, `r = 1`), axis 2, one
//! schedule `schedule(Prof::S, 256, 0.03)`, `lam_start = lam_end = lam[0]`. Passes are repeated until at least `--min-seconds` have
//! passed; the rate is beats over wall time.
//!
//! usage: xg5_instr [--fn 10|11] [--threads 16] [--count 65536] [--min-seconds 10] [--write-momenta <file>]
//!   --fn 11: `r_k(k, 2, 0.03, 64)` at the same momenta (the printed-beside ratio), 64 beats a record.
use drift1_frozen::drift::{exact_run, r_k, schedule, Fault, Prof};
use drift1_frozen::held_reads::par_map;
use std::time::Instant;

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

pub fn momenta(n: usize) -> Vec<[f64; 3]> {
    let mut g = G(0x5358_2027);
    (0..n).map(|_| [(2.0 * g.g() - 1.0) * std::f64::consts::PI, (2.0 * g.g() - 1.0) * std::f64::consts::PI, (2.0 * g.g() - 1.0) * std::f64::consts::PI]).collect()
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let get = |k: &str, d: &str| args.iter().position(|a| a == k).map(|i| args[i + 1].clone()).unwrap_or_else(|| d.to_string());
    let f: u32 = get("--fn", "10").parse().unwrap();
    let th: usize = get("--threads", "16").parse().unwrap();
    let n: usize = get("--count", "65536").parse().unwrap();
    let mins: f64 = get("--min-seconds", "10").parse().unwrap();
    let ks = momenta(n);
    let lam = schedule(Prof::S, 256, 0.03, Fault::NONE);
    if let Some(i) = args.iter().position(|a| a == "--write-momenta") {
        // the same workload for the device and the kernel: one line per record, fn 10's inputs as hex bits, and the schedule
        let mut s = String::new();
        s += &lam.iter().map(|x| format!("{:016x}", x.to_bits())).collect::<Vec<_>>().join(" ");
        s += "\n";
        for k in &ks {
            s += &format!("{:016x} {:016x} {:016x}\n", k[0].to_bits(), k[1].to_bits(), k[2].to_bits());
        }
        std::fs::write(&args[i + 1], s).unwrap();
        eprintln!("wrote {} momenta and the schedule ({} beats)", ks.len(), lam.len());
        return;
    }
    let beats_per = if f == 10 { lam.len() } else { 64 };
    let t0 = Instant::now();
    let mut passes = 0usize;
    let mut sink = 0.0f64;
    loop {
        let r: Vec<f64> = if f == 10 {
            par_map(&ks, th, |k| exact_run(*k, 2, &lam, lam[0], lam[0], Fault::NONE).p_minus)
        } else {
            par_map(&ks, th, |k| r_k(*k, 2, 0.03, 64, Fault::NONE))
        };
        sink += r.iter().sum::<f64>();
        passes += 1;
        if t0.elapsed().as_secs_f64() >= mins {
            break;
        }
    }
    let secs = t0.elapsed().as_secs_f64();
    let beats = (passes * n * beats_per) as f64;
    println!("XG5 instrument fn {} threads {} records {} passes {} seconds {:.3} beats {:.0} beats_per_second {:.6e} (checksum {:e})", f, th, n, passes, secs, beats, beats / secs, sink);
}

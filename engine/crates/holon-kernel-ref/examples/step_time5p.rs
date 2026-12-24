//! The referee's read, timed for test P8 of S5p (`engine/kernel/briefs/PHASES.md` B15): seed 11; a pool of 1,024
//! elements, each `e = below(ne)`, again until it has four nodes; 65,536 records, each the pool's element at
//! `below(1024)`, the place `(0.25 + 0.5 frac(), 0.25 + 0.5 frac())` of it and the element as the hint; 32
//! passes not timed, then 32 timed: 2,097,152 reads by volume and energy. `kernel/step_time5p.mjs` makes the
//! same reads on the module; `gate5p.mjs` runs the two in turn, each in a process of its own.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example step_time5p
//! ```

use holon_kernel_ref::water5::phase::Phases;
use holon_kernel_ref::water5p::{read_sheet, Gen};

const N: usize = 65_536;
const PASSES: usize = 32;
const POOL: usize = 1024;

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("step_time5p: run with --release");
        std::process::exit(2);
    }
    let sheet = read_sheet(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/sheet5.bin"));
    let mut m = Phases::new();
    assert_eq!(m.p_boot(&sheet.bytes), sheet.ne() as i32, "p_boot refused ({})", m.p_why());
    let ne = sheet.ne() as u64;
    let mut g = Gen(11);
    let four = |g: &mut Gen| loop {
        let e = g.below(ne) as usize;
        if sheet.four(e) {
            return e;
        }
    };
    let pool: Vec<usize> = (0..POOL).map(|_| four(&mut g)).collect();
    let recs: Vec<(f64, f64, i32)> = (0..N)
        .map(|_| {
            let e = pool[g.below(POOL as u64) as usize];
            let s = 0.25 + 0.5 * g.frac();
            let t = 0.25 + 0.5 * g.frac();
            let (v, u, _) = sheet.place4(e, s, t);
            (v, u, e as i32)
        })
        .collect();
    let passes = |m: &mut Phases| {
        let mut answered = 0usize;
        for _ in 0..PASSES {
            for &(v, u, e) in &recs {
                if m.p_vu(v, u, e) >= 0 {
                    answered += 1;
                }
            }
        }
        answered
    };
    let reads = N * PASSES;
    assert_eq!(passes(&mut m), reads, "a hinted read is off the sheet");
    let t0 = std::time::Instant::now();
    let answered = passes(&mut m);
    let ns = t0.elapsed().as_secs_f64() * 1e9 / reads as f64;
    assert_eq!(answered, reads, "a hinted read is off the sheet");
    println!("{reads} reads by volume and energy with their hints timed after {reads} not timed, {N} records of a pool of {POOL} elements, seed 11; {} answered by the hint", m.p_count(0));
    println!("digest=0x{:016x}", m.p_digest() as u64);
    println!("read_ns={ns:.3}");
}

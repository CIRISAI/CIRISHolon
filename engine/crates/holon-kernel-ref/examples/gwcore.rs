//! Lane GW's synthetic cores (`engine/kernel/SPEC_GOLDWORM.md` section 9): `S32`, `S16`, `S64`, `S32P` and the overflow core,
//! written as little-endian f32 files in layout order, the file every engine reads. Prints each file's sha256 and writes
//! `gwcores.sha256` beside them (the `sha256sum` format).
//!   gwcore <out dir>

use holon_kernel_ref::goldworm::*;
use std::fmt::Write as _;

fn main() {
    sha256_self_test();
    let dir = std::env::args().nth(1).expect("gwcore <out dir>");
    std::fs::create_dir_all(&dir).unwrap();
    let mut sums = String::new();
    let mut all: Vec<(String, usize, usize, Vec<f32>)> = CORES.iter().map(|&(n, q, a)| (n.to_string(), q, a, synthetic_core(q, a))).collect();
    all.push(("S32_OVERFLOW".to_string(), 32, 192, overflow_core()));
    for (name, q, atoms, c) in all {
        let bytes = core_bytes(&c);
        let file = format!("{name}_q{q}_a{atoms}.f32");
        std::fs::write(format!("{dir}/{file}"), &bytes).unwrap();
        let h = sha256(&bytes);
        println!("{name}: q {q}, atoms {atoms}, {} floats, {} bytes, sha256 {h}  {file}", c.len(), bytes.len());
        writeln!(sums, "{h}  {file}").unwrap();
    }
    std::fs::write(format!("{dir}/gwcores.sha256"), sums).unwrap();
}

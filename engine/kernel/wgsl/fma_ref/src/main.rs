//! fma_ref <in> <out>: `in` holds triples of u64 (a, b, c bit patterns, little-endian); `out` gets, per triple,
//! the bits of a.mul_add(b, c) (one rounding, the CPU's fused multiply-add). Every NaN result is written as
//! 0x7FF8000000000000 so that only the class is carried (SPEC_WGSL.md section 1.2).
use std::fs;
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let inp = fs::read(&a[1]).expect("read");
    assert!(inp.len() % 24 == 0);
    let w = |i: usize| f64::from_bits(u64::from_le_bytes(inp[i * 8..i * 8 + 8].try_into().unwrap()));
    let n = inp.len() / 24;
    let mut out = Vec::with_capacity(n * 8);
    for k in 0..n {
        let r = w(3 * k).mul_add(w(3 * k + 1), w(3 * k + 2));
        let b = if r.is_nan() { 0x7FF8000000000000u64 } else { r.to_bits() };
        out.extend_from_slice(&b.to_le_bytes());
    }
    fs::write(&a[2], out).expect("write");
}

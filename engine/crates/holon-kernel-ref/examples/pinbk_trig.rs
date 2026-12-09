//! Pins of the shared trig fragment `engine/kernel/b4/00_trig.wat` (= `b5/00_trig.wat`), kernel mode of
//! `holon_kernel_ref::bk_trig`. Scripts: L1's generator (`SPEC_L1.md` section 8) from the seed `0x4234_2026`,
//! 4096 arguments per function; FNV-1a 64 over the result bits, in turn.
//! Usage: `cargo run --release -p holon-kernel-ref --example pinbk_trig > pins_bk_trig.json`

use holon_kernel_ref::bk_trig::{acos_k, fnv_words, log2_k, sincos_k};

struct G(u64);
impl G {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

fn script(f: impl Fn(f64) -> Vec<f64>, arg: impl Fn(f64) -> f64) -> String {
    let mut g = G(0x4234_2026);
    let mut w = Vec::new();
    for _ in 0..4096 {
        let x = arg(g.next());
        for v in f(x) {
            w.push(v.to_bits());
        }
    }
    format!("{:016x}", fnv_words(&w))
}

fn main() {
    let sc = script(|x| { let (s, c) = sincos_k(x); vec![s, c] }, |g| (g - 0.5) * 900.0);
    let at = script(|x| vec![holon_kernel_ref::coarse::atan(x)], |g| (g - 0.5) * 40.0);
    let ac = script(|x| vec![acos_k(x)], |g| 2.0 * g - 1.0);
    let ex = script(|x| vec![holon_kernel_ref::atom4::exp_k(x)], |g| (g - 0.5) * 60.0);
    let lg = script(|x| vec![log2_k(x)], |g| g * g * g * 4.0 + 1e-300);
    println!("{{");
    println!("  \"sincos\": \"{sc}\",");
    println!("  \"atan\": \"{at}\",");
    println!("  \"acos\": \"{ac}\",");
    println!("  \"exp\": \"{ex}\",");
    println!("  \"log2\": \"{lg}\"");
    println!("}}");
}

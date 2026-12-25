//! Writes `engine/kernel/pins3c.json`: the scripts of `kernel/briefs/NUCLEUS.md` (B7) run on the referee. A record is
//! `[return, charge6, words, leptons, row, refusals, why, mass, over, over_mev, digest]`, the three f64 and the digest
//! as `0x` and 16 hex digits. `PINS3C_SHAPE.md` names the fields. With `--print` it writes nothing and prints the ten.

use holon_kernel_ref::closed3::{run, scripts, Closed3};
use holon_kernel_ref::nucleus3::rows;

fn main() {
    if std::env::args().any(|a| a == "--print") {
        println!("Z  A  charge electrons count declared_u over_u over_MeV over_part");
        for r in rows() {
            let mut k = Closed3::default();
            assert_eq!(k.nucleus(r.z, r.a), 1);
            println!("{:2} {:2} {} {} {} {} {:+.8} {:+.4} {:+.4}%", r.z, r.a, k.q6 / 6, k.leptons, k.mass(), r.mass_u, k.over, k.over_mev, 100.0 * k.over / r.mass_u);
        }
        return;
    }
    let mut out = String::from("{\n");
    let all = scripts();
    for (n, (name, calls)) in all.iter().enumerate() {
        let mut k = Closed3::default();
        k.init();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let ret = run(&mut k, c);
                format!(
                    "[{},{},{},{},{},{},{},\"0x{:016x}\",\"0x{:016x}\",\"0x{:016x}\",\"0x{:016x}\"]",
                    ret, k.q6, k.words, k.leptons, k.row_index(), k.refusals, k.why,
                    k.mass().to_bits(), k.over.to_bits(), k.over_mev.to_bits(), k.digest()
                )
            })
            .collect();
        out.push_str(&format!("\"{}\":[\n{}\n]{}\n", name, recs.join(",\n"), if n + 1 < all.len() { "," } else { "" }));
    }
    out.push_str("}\n");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins3c.json");
    std::fs::write(path, out).expect("write pins3c.json");
    println!("wrote {}", path);
}

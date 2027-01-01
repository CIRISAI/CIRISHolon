//! Writes `engine/kernel/pins3f.json`: the scripts of `kernel/briefs/FUSE.md` (F4) run on the referee. A record is the
//! call's return and every reading, both sides, then S3c's digest; `PINS3F_SHAPE.md` names the fields. An f64 and a
//! digest are `0x` and 16 hex digits. With `--print` it writes nothing and prints the reactions.

use holon_kernel_ref::closed3::Closed3;
use holon_kernel_ref::fuse3::{reaction, reactions, refused, rowless, run, scripts, Fuse3};

fn main() {
    if std::env::args().any(|a| a == "--print") {
        for (name, i, o) in reactions().iter().chain(&refused()).chain(&rowless()) {
            let mut k = Fuse3::default();
            let ret = reaction([i, o]).into_iter().filter_map(|c| run(&mut k, c)).last();
            let v = k.view();
            let b = v.books.map(|b| [b.sets, b.words, b.beats, b.places]);
            println!(
                "{name}: in {:?} out {:?}; close {} why {}; {:.11} u {:.4} MeV 0x{:016x} 0x{:016x}; neutrinos {}",
                b[0], b[1], ret.unwrap(), k.why, k.energy_u, k.energy_mev, k.energy_u.to_bits(), k.energy_mev.to_bits(), v.neutrinos
            );
        }
        return;
    }
    let mut out = String::from("{\n");
    let all = scripts();
    for (n, (name, calls)) in all.iter().enumerate() {
        let mut k = Fuse3 { set3: Closed3::default(), ..Fuse3::default() };
        k.init();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let ret = run(&mut k, c).map_or("null".to_string(), |r| r.to_string());
                let v = k.view();
                let side = |s: usize| {
                    let b = v.books[s];
                    format!("{},{},{},{},{},{},{}", b.sets, b.words, b.beats, b.places, b.charge6, v.nuclei[s], v.electrons[s])
                };
                format!(
                    "[{},{},{},{},{},\"0x{:016x}\",\"0x{:016x}\",{},{},{},\"0x{:016x}\",\"0x{:016x}\"]",
                    ret, side(0), side(1), v.apart, k.closed as i32, k.energy_u.to_bits(), k.energy_mev.to_bits(),
                    v.neutrinos, k.refusals, k.why, v.digest, k.set3.digest()
                )
            })
            .collect();
        println!("{name}: {} records", recs.len());
        out.push_str(&format!("\"{}\":[\n{}\n]{}\n", name, recs.join(",\n"), if n + 1 < all.len() { "," } else { "" }));
    }
    out.push_str("}\n");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins3f.json");
    std::fs::write(path, out).expect("write pins3f.json");
    println!("wrote {}", path);
}

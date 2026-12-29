//! Writes `engine/kernel/pins3w.json`: the scripts of `kernel/briefs/WEAK.md` (B10) run on the referee. A record is
//! `[return, the 24 whole numbers of $WEAK, its six f64, its digest]`, the f64 and the digest as `0x` and 16 hex
//! digits. `PINS3W_SHAPE.md` names the fields. With `--print` it writes nothing and prints the readings.

use holon_kernel_ref::nucleus3::rows;
use holon_kernel_ref::weak3::{mirror_row, run, scripts, Weak3};

fn print() {
    let mut k = Weak3::default();
    println!("places read beat hand weak");
    for w in 0..8 {
        k.read(w);
        println!("{w:03b} {:4} {:2} {:2} {}", k.corner.read, k.corner.beat, k.corner.hand, k.corner.weak);
    }
    println!("set word nucleon words q6 gone6 kind");
    for (z, i) in [(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)] {
        let ret = k.set(z, i);
        println!("{z} {i} {ret} {:?} {:2} {:2} {:2}", k.set.words, k.set.q6, k.set.gone6, k.set.kind);
    }
    k.neutron();
    println!("{:?}", k.strengths);
    println!("{:?}", k.hands);
    println!("the neutron: {:?}", k.fall);
    for (i, r) in rows().iter().enumerate().filter(|(i, _)| mirror_row(*i as i32).is_some()) {
        k.mirror(i as i32);
        println!("row {i}, the mirror Z={} A={}: way {}, {:?}", r.z + 1, r.a, k.way, k.fall);
    }
}

fn main() {
    if std::env::args().any(|a| a == "--print") {
        return print();
    }
    let hex = |bits: u64| format!("\"0x{bits:016x}\"");
    let mut out = String::from("{\n");
    let all = scripts();
    for (n, (name, calls)) in all.iter().enumerate() {
        let mut k = Weak3::default();
        k.init();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let mut fields = vec![run(&mut k, c).to_string()];
                fields.extend(k.numbers().iter().map(i32::to_string));
                fields.extend(k.values().iter().map(|v| hex(v.to_bits())));
                fields.push(hex(k.digest()));
                format!("[{}]", fields.join(","))
            })
            .collect();
        let comma = if n + 1 < all.len() { "," } else { "" };
        out.push_str(&format!("\"{name}\":[\n{}\n]{comma}\n", recs.join(",\n")));
    }
    out.push_str("}\n");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins3w.json");
    std::fs::write(path, out).expect("write pins3w.json");
    println!("wrote {}", path);
}

//! Writes `engine/kernel/pins.json`: the scripts of `kernel/SPEC.md` section 10, run on the
//! referee, every f64 as its 16-hex-digit bit pattern and every record as hex bytes.

use holon_kernel_ref::coarse;
use holon_kernel_ref::exact::Exact;
use holon_kernel_ref::Kernel;
use std::fmt::Write as _;

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

fn hex_bytes(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len() * 2);
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s
}

fn cells_json(k: &Kernel) -> String {
    let mut parts: Vec<String> = Vec::with_capacity(2404);
    for c in k.cells() {
        for v in c {
            parts.push(format!("\"{}\"", hx(v)));
        }
    }
    format!("[{}]", parts.join(","))
}

fn straight(a: f64) -> String {
    let mut k = Kernel::new(a);
    let mut frames: Vec<String> = Vec::new();
    let mut cells: Vec<String> = Vec::new();
    for f in 1..=300u32 {
        k.frame(1);
        frames.push(format!(
            "{{\"t\":{},\"norm\":\"{}\",\"m2\":\"{}\",\"reach\":{},\"digest\":\"{:016x}\"}}",
            k.t(),
            hx(k.norm()),
            hx(k.second_moment()),
            k.reach(),
            k.digest()
        ));
        if matches!(f, 1 | 2 | 3 | 150 | 300) {
            cells.push(format!("\"{}\":{}", f, cells_json(&k)));
        }
    }
    format!("{{\"frames\":[{}],\"cells\":{{{}}}}}", frames.join(","), cells.join(","))
}

fn zoom(a: f64) -> String {
    let mut k = Kernel::new(a);
    let mut steps: Vec<String> = Vec::new();
    let mut go = |k: &mut Kernel, n: i32| {
        k.frame(n);
        steps.push(format!("{{\"marks\":\"{}\",\"digest\":\"{:016x}\"}}", hex_bytes(k.marks_bytes()), k.digest()));
    };
    for _ in 0..100 {
        go(&mut k, 1);
    }
    k.set_view(2.0, 300);
    go(&mut k, 50);
    k.set_view(8.0, 75);
    go(&mut k, 50);
    k.set_view(1.0, 601);
    for _ in 0..100 {
        go(&mut k, 1);
    }
    format!("{{\"steps\":[{}],\"ledger\":\"{}\",\"cells\":{}}}", steps.join(","), hex_bytes(&k.ledger_bytes()), cells_json(&k))
}

fn exact() -> String {
    let mut e = Exact::new();
    let mut frames: Vec<String> = Vec::new();
    for _ in 0..60 {
        e.step();
        let cells: Vec<String> = e.cells.iter().flat_map(|c| c.iter()).map(|v| v.to_string()).collect();
        frames.push(format!("{{\"t\":{},\"norm\":\"{}\",\"cells\":[{}]}}", e.t, e.norm(), cells.join(",")));
    }
    format!("{{\"frames\":[{}]}}", frames.join(","))
}

fn probe() -> String {
    let mut out: Vec<String> = Vec::new();
    for &a in &[1.0f64, 0.9f64] {
        let b = (1.0 - a * a).sqrt();
        for i in 0..64 {
            let x = -1.2 + 2.4 * (i as f64) / 63.0;
            let arg = if x.abs() < a { (b * x) / (a * a - x * x).sqrt() } else { x };
            out.push(format!(
                "{{\"a\":\"{}\",\"b\":\"{}\",\"x\":\"{}\",\"atan\":\"{}\",\"cdf\":\"{}\"}}",
                hx(a),
                hx(b),
                hx(x),
                hx(coarse::atan(arg)),
                hx(coarse::cdf(a, b, x))
            ));
        }
    }
    format!("[{}]", out.join(","))
}

fn main() {
    let json = format!(
        "{{\"straight\":{{\"1.0\":{},\"0.9\":{}}},\"zoom\":{{\"1.0\":{},\"0.9\":{}}},\"exact\":{},\"coarse_probe\":{}}}\n",
        straight(1.0),
        straight(0.9),
        zoom(1.0),
        zoom(0.9),
        exact(),
        probe()
    );
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins.json");
    std::fs::write(path, json).expect("write pins.json");
    println!("wrote {}", path);
}

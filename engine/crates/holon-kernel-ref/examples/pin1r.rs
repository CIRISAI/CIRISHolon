//! Writes `engine/kernel/src/a1_table1r.wat` (first run only; otherwise compares and exits non-zero
//! on any difference) and `engine/kernel/pins1r.json`: the scripts of `kernel/SPEC_S1R.md` section 6
//! on the referee. f64 as `0x` + 16 hex digits of their bits (`*_dec` the decimal), digests `0x` + 16 hex.

use holon_kernel_ref::read1r::{table1r, table1r_wat, Read1R};
use std::fmt::Write as _;

fn hx(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}
fn hd(x: u64) -> String {
    format!("0x{:016x}", x)
}
fn q(s: String) -> String {
    format!("\"{}\"", s)
}
fn hex_bytes(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len() * 2);
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s
}
fn dec(x: f64) -> String {
    format!("{:e}", x)
}
/// `"name":"0x..","name_dec":1e0`
fn fld(name: &str, x: f64) -> String {
    format!("\"{}\":{},\"{}_dec\":{}", name, q(hx(x)), name, dec(x))
}

struct Word {
    p: f64,
    digest: u64,
    norm_max: f64,
}

fn word(t: i32, place: i32, flags: i32) -> Word {
    let mut k = Read1R::new();
    assert_eq!(k.init(t, place, flags), 1);
    k.frame(t);
    Word { p: k.p(), digest: k.digest(), norm_max: k.norm_max() }
}

fn main() {
    // the table fragment
    let wat = table1r_wat();
    let wat_path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src/a1_table1r.wat");
    match std::fs::read_to_string(wat_path) {
        Ok(old) => {
            if old != wat {
                eprintln!("a1_table1r.wat DIFFERS from the referee's generated table: {}", wat_path);
                std::process::exit(1);
            }
            println!("a1_table1r.wat equals the generated table");
        }
        Err(_) => {
            std::fs::write(wat_path, &wat).expect("write a1_table1r.wat");
            println!("wrote {}", wat_path);
        }
    }

    let tab = table1r();
    let table_json = format!(
        "{{\"bits\":[{}],\"dec\":[{}]}}",
        tab.iter().map(|v| q(hx(*v))).collect::<Vec<_>>().join(","),
        tab.iter().map(|v| dec(*v)).collect::<Vec<_>>().join(",")
    );

    // word
    let mut word_rows: Vec<String> = Vec::new();
    let mut pw = std::collections::HashMap::new();
    for t in [128, 256, 512] {
        for place in [0, 5, 10, 15] {
            let w = word(t, place, 0);
            word_rows.push(format!(
                "{{\"T\":{},\"place\":{},{},\"digest\":{},{}}}",
                t,
                place,
                fld("p", w.p),
                q(hd(w.digest)),
                fld("norm_max", w.norm_max)
            ));
            pw.insert((t, place), w.p);
        }
    }

    // still
    let mut still_rows: Vec<String> = Vec::new();
    let mut ps = std::collections::HashMap::new();
    for place in [0, 15] {
        let w = word(128, place, 1);
        still_rows.push(format!("{{\"place\":{},{}}}", place, fld("p", w.p)));
        ps.insert(place, w.p);
    }

    // unread
    let mut unread_rows: Vec<String> = Vec::new();
    let mut ud: Vec<u64> = Vec::new();
    let mut unorm = 0.0f64;
    for place in [0, 5, 10, 15] {
        let w = word(512, place, 2);
        unread_rows.push(format!(
            "{{\"place\":{},{},\"digest\":{},{}}}",
            place,
            fld("p", w.p),
            q(hd(w.digest)),
            fld("norm_max", w.norm_max)
        ));
        ud.push(w.digest);
        unorm = unorm.max((w.norm_max - 1.0).abs());
    }
    let unread_agree = ud.iter().all(|d| *d == ud[0]);

    // zoom1r
    let mut z = Read1R::new();
    z.init(128, 5, 0);
    let mut calls: Vec<String> = Vec::new();
    let mut go = |z: &mut Read1R, n: i32, view: Option<f64>| {
        if let Some(v) = view {
            z.set_view(v);
        }
        z.frame(n);
        calls.push(format!(
            "{{\"n\":{},{},\"marks\":{},\"count\":{},\"t\":{}}}",
            n,
            fld("p", z.p()),
            q(hd(z.marks_digest())),
            z.mark_count(),
            z.t()
        ));
    };
    go(&mut z, 40, None);
    go(&mut z, 40, Some(4.0));
    go(&mut z, 48, Some(1.0));
    let rows: Vec<String> = z
        .ledger()
        .iter()
        .map(|r| {
            format!(
                "{{\"t\":{},\"tier\":{},\"dir\":{},{},{}}}",
                r.t,
                r.tier,
                r.dir,
                fld("quantity", r.quantity),
                fld("price", r.price)
            )
        })
        .collect();
    let zoom_digest = z.digest();
    let zoom_json = format!(
        "{{\"calls\":[{}],\"ledger_rows\":[{}],\"ledger\":\"{}\",\"digest\":{},\"digest_equals_word_128_5\":{}}}",
        calls.join(","),
        rows.join(","),
        hex_bytes(&z.ledger_bytes()),
        q(hd(zoom_digest)),
        zoom_digest == word(128, 5, 0).digest
    );

    // refuse
    let mut k = Read1R::new();
    k.init(128, 5, 0);
    k.frame(128);
    let (t0, p0, d0) = (k.t(), k.p(), k.digest());
    let rets = [k.init(100, 5, 0), k.init(128, 16, 0), k.init(128, 5, 4)];
    let unchanged = k.t() == t0 && k.p().to_bits() == p0.to_bits() && k.digest() == d0;
    let refuse_json = format!(
        "{{\"returns\":[{},{},{}],\"t\":{},{},\"digest\":{},\"unchanged\":{}}}",
        rets[0], rets[1], rets[2], t0, fld("p", p0), q(hd(d0)), unchanged
    );

    // derived gate readings
    let dt = |t: i32, place: i32| (t as f64) * (pw[&(t, place)] - pw[&(t, 0)]);
    let mut dsum: Vec<String> = Vec::new();
    let mut d_rich = std::collections::HashMap::new();
    for place in [5, 10, 15] {
        let d256 = dt(256, place);
        let d512 = dt(512, place);
        let d = 2.0 * d512 - d256;
        d_rich.insert(place, d);
        dsum.push(format!(
            "{{\"place\":{},{},{},{}}}",
            place,
            fld("D_256", d256),
            fld("D_512", d512),
            fld("D", d)
        ));
    }
    let f5 = d_rich[&5] / d_rich[&15];
    let f10 = d_rich[&10] / d_rich[&15];
    let still_diff = (ps[&15] - ps[&0]).abs();
    let derived = format!(
        "{{\"D\":[{}],{},{},{},{},\"unread_digests_agree\":{},{}}}",
        dsum.join(","),
        fld("frac_5_15", f5),
        fld("frac_10_15", f10),
        fld("still_abs_diff", still_diff),
        fld("word_512_15_norm_max", word(512, 15, 0).norm_max),
        unread_agree,
        fld("unread_max_norm_dev", unorm)
    );

    let json = format!(
        "{{\"table1r\":{},\"word\":[{}],\"still\":[{}],\"unread\":[{}],\"zoom1r\":{},\"refuse\":{},\"derived\":{}}}\n",
        table_json,
        word_rows.join(","),
        still_rows.join(","),
        unread_rows.join(","),
        zoom_json,
        refuse_json,
        derived
    );
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins1r.json");
    std::fs::write(path, json).expect("write pins1r.json");

    println!("D(5)/D(15)  = {:.6} (1/3 = {:.6}, off {:.4} %)", f5, 1.0 / 3.0, ((f5 * 3.0) - 1.0).abs() * 100.0);
    println!("D(10)/D(15) = {:.6} (2/3 = {:.6}, off {:.4} %)", f10, 2.0 / 3.0, ((f10 * 1.5) - 1.0).abs() * 100.0);
    println!("D(15) = {:e}", d_rich[&15]);
    println!("|P_still(15) - P_still(0)| = {:e}", still_diff);
    println!("unread max |norm_max - 1| = {:e}", unorm);
    println!("unread four digests agree: {}", unread_agree);
    println!("zoom digest == word(128,5): {}", zoom_digest == word(128, 5, 0).digest);
    println!("wrote {}", path);
}

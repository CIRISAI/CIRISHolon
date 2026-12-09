//! BARRINGTON-5 amendment 1 (`conformance/omega/BARRINGTON5_AMEND1.md`): the 14 records of R, of T in platform mode
//! and of T in kernel mode, gates K1 and K2 with plants P-K1 and P-K2, and the kernel-minus-platform field
//! differences. The JSON it prints is what `engine/kernel/gate_barrington5.mjs` reads (gate K3).
//! Usage: `cargo run --release -p holon-kernel-ref --example pinb5 > b5_pins.json`

use holon_kernel_ref::barrington5k::{referee_records, twin_records, Rec5, NAMES};
use holon_kernel_ref::bk_trig::{k2_check, k2_plant, record_start, record_take, Trig};

fn hex(v: u64) -> String {
    format!("{v:016x}")
}

fn digests(recs: &[Rec5]) -> String {
    let parts: Vec<String> =
        NAMES.iter().zip(recs).map(|(n, r)| format!("\"{n}\": \"{}\"", hex(r.digest()))).collect();
    format!("{{{}}}", parts.join(", "))
}

fn num(v: f64) -> String {
    if v.is_finite() {
        format!("{v:e}")
    } else {
        format!("\"{v}\"")
    }
}

fn main() {
    let r = referee_records();
    let (tp, fp_p) = twin_records(Trig::Platform);
    record_start();
    let (tk, fp_k) = twin_records(Trig::Kernel);
    let list = record_take();

    // K1: T(platform) == R on all 14 records
    let k1_diff: Vec<&str> =
        NAMES.iter().zip(r.iter().zip(&tp)).filter(|(_, (a, b))| a.digest() != b.digest()).map(|(n, _)| *n).collect();
    // P-K1: T's N1 record with bit 0 of its first f64 word flipped
    let mut planted = tp[11].clone();
    let fi = planted.is_f.iter().position(|&f| f).unwrap();
    planted.w[fi] ^= 1;
    let pk1_convicted = planted.digest() != r[11].digest();

    // K2(a)
    let (k2a_green, worst_abs, worst_ulp, wide, n_list) = k2_check(&list);
    let (pk2_green, pk2_abs, pk2_ulp, _, _) = k2_check(&k2_plant(&list));
    let by_fun = |f: holon_kernel_ref::bk_trig::Fun| list.iter().filter(|e| e.0 == f).count();
    use holon_kernel_ref::bk_trig::Fun;
    // K2(b): the census's float periods, kernel against platform, mode for mode
    let k2b_diff = fp_p.iter().zip(&fp_k).filter(|(a, b)| a != b).count();

    // the records of T in kernel mode, word for word (the gate decodes them)
    let mut kr = Vec::new();
    for (n, rec) in NAMES.iter().zip(&tk) {
        let words: Vec<String> = rec.w.iter().map(|w| format!("\"{}\"", hex(*w))).collect();
        let isf: Vec<String> = rec.is_f.iter().map(|b| if *b { "1".into() } else { "0".into() }).collect();
        let names: Vec<String> = rec.names.iter().map(|s| format!("\"{s}\"")).collect();
        kr.push(format!(
            "\"{n}\": {{\"words\": [{}], \"is_f\": [{}], \"names\": [{}]}}",
            words.join(", "),
            isf.join(", "),
            names.join(", ")
        ));
    }
    // kernel minus platform, field by field, where the bits differ
    let mut fd = Vec::new();
    for (n, (a, b)) in NAMES.iter().zip(tp.iter().zip(&tk)) {
        let mut rows = Vec::new();
        for k in 0..a.w.len() {
            if a.w[k] != b.w[k] {
                if a.is_f[k] {
                    let (pv, kv) = (f64::from_bits(a.w[k]), f64::from_bits(b.w[k]));
                    rows.push(format!(
                        "[\"{}\", {}, {}, {}]",
                        a.names[k],
                        num(pv),
                        num(kv),
                        num(kv - pv)
                    ));
                } else {
                    rows.push(format!("[\"{}\", {}, {}, null]", a.names[k], a.w[k] as i64, b.w[k] as i64));
                }
            }
        }
        fd.push(format!("\"{n}\": [{}]", rows.join(", ")));
    }

    println!("{{");
    println!("  \"names\": [{}],", NAMES.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(", "));
    println!("  \"R\": {},", digests(&r));
    println!("  \"T_platform\": {},", digests(&tp));
    println!("  \"T_kernel\": {},", digests(&tk));
    println!(
        "  \"branch_recorded\": {{\"N1\": {}, \"N2\": {}, \"N3\": {}}},",
        r[11].w[0], r[12].w[0], r[13].w[0]
    );
    println!(
        "  \"K1\": {{\"verdict\": \"{}\", \"differing\": [{}]}},",
        if k1_diff.is_empty() { "GREEN" } else { "RED" },
        k1_diff.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(", ")
    );
    println!("  \"P_K1\": \"{}\",", if pk1_convicted { "CONVICTED" } else { "FAILED" });
    println!(
        "  \"K2a\": {{\"verdict\": \"{}\", \"listed\": {n_list}, \"sin\": {}, \"cos\": {}, \"atan\": {}, \"acos\": {}, \"exp\": {}, \"log2\": {}, \"sincos_wide_left_to_K2b\": {wide}, \"worst_sincos_abs\": {}, \"worst_ulp\": {}}},",
        if k2a_green { "GREEN" } else { "RED" },
        by_fun(Fun::Sin),
        by_fun(Fun::Cos),
        by_fun(Fun::Atan),
        by_fun(Fun::Acos),
        by_fun(Fun::Exp),
        by_fun(Fun::Log2),
        num(worst_abs),
        num(worst_ulp)
    );
    println!(
        "  \"K2b\": {{\"verdict\": \"{}\", \"modes\": {}, \"differing\": {k2b_diff}}},",
        if k2b_diff == 0 { "GREEN" } else { "RED" },
        fp_k.len()
    );
    println!(
        "  \"P_K2\": {{\"verdict\": \"{}\", \"worst_sincos_abs\": {}, \"worst_ulp\": {}}},",
        if pk2_green { "FAILED" } else { "CONVICTED" },
        num(pk2_abs),
        num(pk2_ulp)
    );
    println!("  \"kernel_records\": {{{}}},", kr.join(", "));
    println!("  \"field_diffs\": {{{}}}", fd.join(", "));
    println!("}}");
}

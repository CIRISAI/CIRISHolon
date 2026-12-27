//! `kernel/pins_heavy.json` (`engine/kernel/briefs/HEAVY.md`, B6): heavy water's fork of law 7 and of the arms, run
//! on the referee.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin_heavy              # writes kernel/pins_heavy.json
//! cargo run --release -p holon-kernel-ref --example pin_heavy -- --print   # nothing written
//! ```
//!
//! Two parts. `walk` holds the scripts `small` and `liquid` of `pin5s.rs`, step for step, on a module whose record
//! 7 declares two nuclei of mass 2.0 and whose numbers are `src_s5s_heavy/9n_numbers5.wat`'s: the records are in
//! `PINS5S_SHAPE.md`'s form. `arms` holds the lone water of `arms4.rs` at twice hydrogen's mass: the calls are read
//! from `water_runs/heavy/lone_puts.json`, which `heavy.mjs lone` writes from the solved places, and the pins are
//! the ten levels and the six matrices of the ten states, by their bits.

use holon_kernel_ref::arms4::{Arms, MH, XK};
use holon_kernel_ref::water5::fine5::*;
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5z::{cell_json, step_json};

#[allow(dead_code)]
#[path = "pin5s.rs"]
mod seven;
use seven::five::KERNEL;
use seven::{hashes, run_on, script, Laid};

/// The scripts of `pin5s.rs` that the heavy module walks.
const NAMES: [&str; 2] = ["small", "liquid"];
/// A deuteron's mass over a proton's, by the count of words (`NUCLEUS.md` B4): six over three.
const HEAVY: f64 = 2.0;

/// A text's numbers after `"key":[`, as the bits that the host wrote, sixteen hex digits each.
fn bits_after(text: &str, key: &str) -> Vec<u64> {
    let at = text.find(&format!("\"{key}\":[")).unwrap_or_else(|| panic!("no {key}")) + key.len() + 4;
    let end = at + text[at..].find(']').expect("a list ends");
    text[at..end]
        .split(',')
        .filter(|w| !w.trim().is_empty())
        .map(|w| u64::from_str_radix(w.trim().trim_matches('"').trim_start_matches("0x"), 16).expect("hex"))
        .collect()
}

/// The lone water at a mass: `v_init`, each solved place put in the host's order, the two curves, `v_lone`.
fn arms(text: &str, mh: f64) -> (Arms, Vec<u64>) {
    let arm = bits_after(text, "arm");
    let puts = bits_after(text, "puts");
    let mut k = Arms::new();
    assert_eq!(k.init_of(f64::from_bits(arm[0]), f64::from_bits(arm[1]), mh), 1, "v_init");
    let mut curved = false;
    for p in puts.chunks(3) {
        let (kind, i, e) = (p[0] as i32, p[1] as i32, f64::from_bits(p[2]));
        if kind == 2 && !curved {
            assert_eq!((k.curve(0), k.curve(1)), (1, 1), "v_curve");
            curved = true;
        }
        assert_eq!(k.put(kind, i, e), 1, "v_put({kind}, {i})");
    }
    assert_eq!(k.lone(), 1, "v_lone");
    let mut out: Vec<u64> = (0..10).map(|j| k.level(2, j).to_bits()).collect();
    out.extend(k.m[XK..XK + 600].iter().map(|x| x.to_bits()));
    (k, out)
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin_heavy: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let print = std::env::args().any(|a| a == "--print");
    // the walk
    let mut l = Laid::read();
    let text = std::fs::read_to_string(format!("{KERNEL}/src_s5s_heavy/9n_numbers5.wat")).expect("the heavy numbers");
    l.numbers = parse_map_wat(&text);
    assert_eq!(l.numbers.len(), RECORD, "the heavy record's bytes");
    let h = hashes(&l);
    println!("pin_heavy: the heavy numbers' digest 0x{:016x}", h.get("sf7"));
    let mut scripts = Vec::new();
    for name in NAMES {
        let mut s = l.module();
        s.light = Some(HEAVY);
        let r = run_on(s, name, &l, &h);
        println!("  {name}: {} records", r.recs.len());
        let calls: Vec<String> = script(name, &l).iter().map(step_json).collect();
        let recs: Vec<String> =
            r.recs.iter().map(|c| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","))).collect();
        scripts.push(format!(
            "\"{name}\":{{\"calls\":[\n{}],\n\"records\":[\n{}]}}",
            calls.join(",\n"),
            recs.join(",\n")
        ));
    }
    // the arms
    let puts = std::fs::read_to_string(format!("{KERNEL}/water_runs/heavy/lone_puts.json")).expect("lone_puts.json");
    let hex = |v: &[u64]| v.iter().map(|x| format!("\"0x{x:016x}\"")).collect::<Vec<_>>().join(",");
    let (k, heavy) = arms(&puts, HEAVY * MH);
    let cm = 219474.6313705;
    let steps: Vec<f64> = (1..10).map(|n| k.step(n) * cm).collect();
    println!("  the lone water at twice the mass: its steps {steps:.1?} cm-1");
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let fields: Vec<String> = seven::fields().iter().map(|f| format!("\"{f}\"")).collect();
    let json = format!(
        "{{\n\"brief\":\"engine/kernel/briefs/HEAVY.md\",\n\"mass\":{HEAVY:?},\n\"hashes\":{{{}}},\n\"fields\":[{}],\n\
         \"walk\":{{\n{}\n}},\n\"arms\":[{}]\n}}\n",
        named.join(","),
        fields.join(","),
        scripts.join(",\n"),
        hex(&heavy)
    );
    if print {
        return println!("pin_heavy: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins_heavy.json"), &json).expect("pins_heavy.json");
    println!("pin_heavy: wrote kernel/pins_heavy.json, {} bytes", json.len());
}

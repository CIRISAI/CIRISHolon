//! Writes `engine/kernel/pins_crew.json`, the digests of the crew's walk (`engine/kernel/briefs/CREW.md`, part 4): the
//! rule's, and for each of the scripts S1 to S9 those of its tables, its groups, its start and its states, played on
//! the referee (`crew.rs`). `engine/kernel/PINS_CREW_SHAPE.md` names the fields.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin_crew            # writes the file
//! cargo run --release -p holon-kernel-ref --example pin_crew -- --print # prints its text, writes nothing
//! ```

use holon_kernel_ref::crew::{pins, rule_digest, scripts, Pins};
use holon_kernel_ref::goldworm::{sha256, sha256_self_test};

/// The folder of the kernel's files.
const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// The digest of the module that part 4 names.
const MODULE: &str = "40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8";

fn script(p: &Pins) -> String {
    let list = |digests: &[String]| digests.iter().map(|d| format!("  \"{d}\"")).collect::<Vec<_>>().join(",\n");
    let one = |name: &str, value: &str| format!("\"{name}\": \"{value}\"");
    let many = |name: &str, digests: &[String]| format!("\"{name}\": [\n{}\n ]", list(digests));
    let fields = [
        one("name", p.name),
        one("tables", &p.tables),
        one("groups", &p.groups),
        one("start", &p.start),
        many("out", &p.out),
        many("back", &p.back),
    ];
    format!("{{{}}}", fields.join(",\n "))
}

fn main() {
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&word.as_str()) {
        eprintln!("pin_crew: unknown argument {word:?} (none or `--print`)");
        std::process::exit(2);
    }
    sha256_self_test();
    let module = format!("{KERNEL}/kernel_walkers_simd.wasm");
    let kernel = sha256(&std::fs::read(&module).unwrap_or_else(|e| panic!("{module}: {e}")));
    assert_eq!(kernel, MODULE, "{module} is not the module that part 4 names");
    let rule = rule_digest();
    let played: Vec<Pins> = scripts().iter().map(pins).collect();
    let text = format!(
        "{{\n\"kernel\": \"{kernel}\",\n\"rule\": \"{rule}\",\n\"scripts\": [\n{}\n]\n}}\n",
        played.iter().map(script).collect::<Vec<_>>().join(",\n")
    );
    if word == "--print" {
        print!("{text}");
        return;
    }
    let path = format!("{KERNEL}/pins_crew.json");
    std::fs::write(&path, &text).unwrap_or_else(|e| panic!("{path}: {e}"));
    println!("pin_crew: the rule {rule}");
    for p in &played {
        let last = &p.back[p.back.len() - 1];
        println!("pin_crew: {} out {} back {}, the last {last}", p.name, p.out.len(), p.back.len());
    }
    println!("pin_crew: wrote {path}, {} bytes", text.len());
}

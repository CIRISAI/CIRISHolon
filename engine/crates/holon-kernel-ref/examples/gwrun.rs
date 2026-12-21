//! GW-INFER-1's H-R producer (`engine/kernel/gw_infer1/README.md` section 5.3; stake section 3, line 192): the referee's
//! `Gw` (`holon_kernel_ref::goldworm`, over the vendored `trace_engine`, unchanged) run on one core file and one
//! sequence file.
//!   gwrun <core file> <q> <atoms> <sequence file> [<reset file>] <output prefix>
//! Writes `<prefix>.logits` (every step `Gw` does not refuse, 1,024 bytes a step, README 3.2) and `<prefix>.json` (README
//! 3.3, `"producer": "H-R"`, `"host": "native"`, `"seconds": null`: no time is taken). Prints one line like
//! `node/produce.mjs`. Exit 0, or 2 on an argument or IO error. It makes no directory.
//! The core's and the sequence's names are their file names without the extension (`$S/data/cores/<NAME>.core`,
//! `$S/data/seq/<T>.seq`, README 2.4); `session` is `null`, since the command line of README 5.3 carries none.

use holon_kernel_ref::goldworm::{nfloats, sha256, sha256_self_test, Gw};
use std::path::Path;

fn stem(p: &str) -> Result<String, String> {
    Path::new(p)
        .file_stem()
        .and_then(|s| s.to_str())
        .map(|s| s.to_string())
        .ok_or_else(|| format!("gwrun: no file name in {p}"))
}

fn read(p: &str) -> Result<Vec<u8>, String> {
    std::fs::read(p).map_err(|e| format!("gwrun: {p}: {e}"))
}

fn input(role: &str, key: &str, bytes: &[u8]) -> String {
    format!("{{\"role\":\"{role}\",\"key\":\"{key}\",\"sha256\":\"{}\",\"bytes\":{}}}", sha256(bytes), bytes.len())
}

fn run(a: &[String]) -> Result<(), String> {
    if a.len() != 6 && a.len() != 7 {
        return Err("usage: gwrun <core file> <q> <atoms> <sequence file> [<reset file>] <output prefix>".into());
    }
    let (core_file, seq_file) = (&a[1], &a[4]);
    let q: i32 = a[2].parse().map_err(|_| format!("gwrun: q {} is not an integer", a[2]))?;
    let atoms: i32 = a[3].parse().map_err(|_| format!("gwrun: atoms {} is not an integer", a[3]))?;
    let reset_file = if a.len() == 7 { Some(&a[5]) } else { None };
    let prefix = &a[a.len() - 1];

    let core_bytes = read(core_file)?;
    let seq = read(seq_file)?;
    let exe_path = std::env::current_exe().map_err(|e| format!("gwrun: current_exe: {e}"))?;
    let exe = std::fs::read(&exe_path).map_err(|e| format!("gwrun: reading its own binary: {e}"))?;
    let (core_name, seq_name) = (stem(core_file)?, stem(seq_file)?);
    let mut inputs = vec![
        input("binary", "gwrun", &exe),
        input("core", &format!("core/{core_name}"), &core_bytes),
        input("seq", &format!("seq/{seq_name}"), &seq),
    ];
    let reset: Option<usize> = match reset_file {
        None => None,
        Some(f) => {
            let rb = read(f)?;
            let text = String::from_utf8(rb.clone()).map_err(|_| format!("gwrun: {f} is not ASCII"))?;
            let r: usize = text.trim().parse().map_err(|_| format!("gwrun: {f} holds no step"))?;
            inputs.push(input("reset", &format!("reset/{}", stem(f)?), &rb));
            Some(r)
        }
    };

    if core_bytes.len() % 4 != 0 {
        return Err(format!("gwrun: {core_file} is not a whole number of f32"));
    }
    // `Gw::core` asserts the layout's length for an admitted shape (q in [1, 64], atoms in [1, 192]); a file of
    // another length is an IO error here, and a shape outside the box is the referee's own refusal (why 6).
    if (1..=64).contains(&q) && (1..=192).contains(&atoms) && core_bytes.len() != 4 * nfloats(q as usize, atoms as usize) {
        return Err(format!("gwrun: {core_file} holds {} bytes, not {}", core_bytes.len(), 4 * nfloats(q as usize, atoms as usize)));
    }
    let floats: Vec<f32> = core_bytes.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect();

    let mut gw = Gw::new();
    gw.core(q, atoms, floats);
    let mut logits: Vec<u8> = Vec::with_capacity(seq.len() * 1024);
    let mut refused: Vec<(usize, i32)> = vec![];
    for (t, &b) in seq.iter().enumerate() {
        if reset == Some(t) {
            gw.reset();
        }
        match gw.step(b as i32) {
            Ok(lg) => {
                for v in lg {
                    logits.extend_from_slice(&v.to_le_bytes());
                }
            }
            Err(w) => refused.push((t, w)),
        }
    }
    let written = logits.len() / 1024;
    let h = sha256(&logits);
    let json = format!(
        "{{\"producer\":\"H-R\",\"core\":\"{core_name}\",\"seq\":\"{seq_name}\",\"session\":null,\"steps\":{},\"reset_step\":{},\"written\":{written},\"refused\":[{}],\"why\":{{{}}},\"first_refused\":{},\"logits_sha256\":\"{h}\",\"logits_bytes\":{},\"inputs\":[{}],\"host\":\"native\",\"page_sha256\":null,\"seconds\":null}}\n",
        seq.len(),
        reset.map(|r| r.to_string()).unwrap_or("null".into()),
        refused.iter().map(|(t, _)| t.to_string()).collect::<Vec<_>>().join(","),
        refused.iter().map(|(t, w)| format!("\"{t}\":{w}")).collect::<Vec<_>>().join(","),
        refused.first().map(|(t, _)| t.to_string()).unwrap_or("null".into()),
        logits.len(),
        inputs.join(","),
    );
    std::fs::write(format!("{prefix}.logits"), &logits).map_err(|e| format!("gwrun: {prefix}.logits: {e}"))?;
    std::fs::write(format!("{prefix}.json"), json).map_err(|e| format!("gwrun: {prefix}.json: {e}"))?;
    let rf = match refused.first() {
        None => "-".to_string(),
        Some((t, _)) => format!("{} from {t}", refused.len()),
    };
    println!("H-R {core_name} {seq_name} steps {} written {written} refused {rf} sha256 {h}", seq.len());
    Ok(())
}

fn main() {
    sha256_self_test();
    let a: Vec<String> = std::env::args().collect();
    if let Err(e) = run(&a) {
        eprintln!("{e}");
        std::process::exit(2);
    }
}

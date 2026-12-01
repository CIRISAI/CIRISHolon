//! The property table's generator. Resumable and sharded; every mode exits inside its budget.
//!
//!   props_gen plan  --species S --commit H --shard-dir D [--budget-s 480] [--block-steps 2000]
//!       run the species' bulk state points that the shard does not have yet (`gen::plan`),
//!       one after another, stopping before the budget would be exceeded; re-run to resume.
//!   props_gen coex  --species S --commit H --shard-dir D [--budget-s 480] [--blocks 60]
//!       melting by direct coexistence, in pieces: the state is a text file in the shard
//!       directory; when the blocks are done the melting point is appended to the shard.
//!   props_gen run   --species S --phase liquid|solid --temp K --cells C --seed N --commit H
//!                   --shard-dir D [--pressure ATM] [--block-steps S] [--measure-blocks M]
//!       one bulk state point.
//!   props_gen merge --shard-dir D --data-dir D2 --commit H
//!       deterministic merge of the shards (sorted, stable formatting), the derived rows, the
//!       boiling points; writes the table and its manifest and reloads them under the digest.
//!
//! Run through the machine's scheduler, one at a time. No row carries a date; its commit and
//! seed are its provenance.

use holon_matter::gen::*;
use holon_matter::props::{manifest_json, Row, Table};
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::time::Instant;

fn die(msg: &str) -> ! {
    eprintln!("props_gen: {msg}");
    std::process::exit(2)
}

fn args() -> HashMap<String, String> {
    let a: Vec<String> = std::env::args().skip(2).collect();
    let mut m = HashMap::new();
    let mut i = 0;
    while i < a.len() {
        let k = a[i].trim_start_matches("--").to_string();
        let v = a.get(i + 1).cloned().unwrap_or_else(|| die(&format!("--{k} needs a value")));
        m.insert(k, v);
        i += 2;
    }
    m
}

fn need<'a>(m: &'a HashMap<String, String>, k: &str) -> &'a str {
    m.get(k).map(|s| s.as_str()).unwrap_or_else(|| die(&format!("missing --{k}")))
}

fn opt<T: std::str::FromStr>(m: &HashMap<String, String>, k: &str, d: T) -> T {
    m.get(k).map(|v| v.parse().unwrap_or_else(|_| die(&format!("--{k} is not a number")))).unwrap_or(d)
}

fn shard_path(dir: &Path, sp: Species) -> PathBuf {
    dir.join(format!("{}.shard.jsonl", sp.name()))
}

fn read_shard(path: &Path) -> Vec<Row> {
    let text = match std::fs::read_to_string(path) {
        Ok(t) => t,
        Err(_) => return vec![],
    };
    let lines: Vec<&str> = text.lines().filter(|l| !l.trim().is_empty()).collect();
    let joined = format!("{{\"schema\":\"holon-matter/props_v1\",\"rows\":[{}]}}", lines.join(","));
    Table::parse(&joined).unwrap_or_else(|e| die(&format!("{}: {e:?}", path.display()))).rows().to_vec()
}

fn append(path: &Path, rows: &[Row]) {
    let mut text = std::fs::read_to_string(path).unwrap_or_default();
    for r in rows {
        text.push_str(&r.to_json());
        text.push('\n');
    }
    std::fs::write(path, text).unwrap();
}

fn print_rows(rows: &[Row]) {
    for r in rows {
        println!("{} {} {} {} K {} atm: {:.6} +- {:.6} {} (N {}, {} steps, dt {} fs)", r.species, r.phase, r.property, r.temp_k, r.pressure_atm, r.value, r.uncertainty, r.unit, r.n, r.steps, r.dt_fs);
    }
}

fn species(m: &HashMap<String, String>) -> Species {
    Species::parse(need(m, "species")).unwrap_or_else(|| die("unknown species"))
}

fn has(shard: &[Row], sp: Species, phase: Phase, t: f64, p: f64) -> bool {
    shard.iter().any(|r| r.species == sp.name() && r.property == "density" && r.phase == phase.name() && (r.temp_k - t).abs() < 1e-9 && (r.pressure_atm - p).abs() < 1e-9)
}

fn bulk(spec: &Spec, commit: &str, shard: &Path) -> bool {
    match measure(spec, commit) {
        Ok(rows) => {
            print_rows(&rows);
            append(shard, &rows);
            true
        }
        Err(e) => {
            println!("REFUSED {} {} {} K {} atm, nothing written: {e:?}", spec.species.name(), spec.phase.name(), spec.t_k, spec.pressure_atm);
            false
        }
    }
}

fn run(m: &HashMap<String, String>) {
    let sp = species(m);
    let phase = Phase::parse(need(m, "phase")).unwrap_or_else(|| die("unknown phase"));
    let mut spec = Spec::new(sp, phase, opt(m, "temp", f64::NAN), opt(m, "cells", bulk_cells(sp)), opt(m, "seed", 1u64));
    spec.pressure_atm = opt(m, "pressure", 1.0);
    spec.block_steps = opt(m, "block-steps", 2000usize);
    spec.measure_blocks = opt(m, "measure-blocks", 10usize);
    let dir = Path::new(need(m, "shard-dir"));
    std::fs::create_dir_all(dir).unwrap();
    if !bulk(&spec, need(m, "commit"), &shard_path(dir, sp)) {
        std::process::exit(3);
    }
}

fn planned(m: &HashMap<String, String>) {
    let t0 = Instant::now();
    let sp = species(m);
    let budget: f64 = opt(m, "budget-s", 480.0);
    let dir = Path::new(need(m, "shard-dir"));
    std::fs::create_dir_all(dir).unwrap();
    let path = shard_path(dir, sp);
    let tm = read_shard(&path).iter().find(|r| r.property == "melting_point").map(|r| r.value);
    let points = plan(sp, tm);
    let mut last = 0.0f64;
    let mut done = 0;
    for (i, pt) in points.iter().enumerate() {
        if has(&read_shard(&path), sp, pt.phase, pt.t_k, pt.pressure_atm) {
            continue;
        }
        let el = t0.elapsed().as_secs_f64();
        if el + 1.3 * last > budget {
            break;
        }
        let mut spec = Spec::new(sp, pt.phase, pt.t_k, bulk_cells(sp), 1 + i as u64);
        spec.pressure_atm = pt.pressure_atm;
        spec.block_steps = opt(m, "block-steps", 2000usize);
        let s = Instant::now();
        let ok = bulk(&spec, need(m, "commit"), &path);
        last = s.elapsed().as_secs_f64();
        done += 1;
        println!("  ({:.0} s)", last);
        if !ok {
            // a refused point is not retried inside this job
            let mut text = std::fs::read_to_string(dir.join(format!("{}.refused.txt", sp.name()))).unwrap_or_default();
            text.push_str(&format!("{} {} {} K {} atm refused\n", sp.name(), pt.phase.name(), pt.t_k, pt.pressure_atm));
            std::fs::write(dir.join(format!("{}.refused.txt", sp.name())), text).unwrap();
            std::process::exit(3);
        }
    }
    let left = plan(sp, tm).iter().filter(|p| !has(&read_shard(&path), sp, p.phase, p.t_k, p.pressure_atm)).count();
    println!("props_gen plan {}: ran {done} points in {:.0} s; {left} points still missing{}", sp.name(), t0.elapsed().as_secs_f64(), if tm.is_none() { " (the points at the melting point wait for the coexistence run)" } else { "" });
}

fn coex(m: &HashMap<String, String>) {
    let t0 = Instant::now();
    let sp = species(m);
    let commit = need(m, "commit");
    let budget: f64 = opt(m, "budget-s", 480.0);
    let target: usize = opt(m, "blocks", 60usize);
    let dir = Path::new(need(m, "shard-dir"));
    std::fs::create_dir_all(dir).unwrap();
    let shard = shard_path(dir, sp);
    if read_shard(&shard).iter().any(|r| r.property == "melting_point") {
        println!("props_gen coex {}: the melting point is already in the shard", sp.name());
        return;
    }
    let sfile = dir.join(format!("{}.coex.state", sp.name()));
    let mut st = match std::fs::read_to_string(&sfile) {
        Ok(t) => coex_from_text(&t).unwrap_or_else(|e| die(&format!("state: {e:?}"))),
        Err(_) => {
            let st = coex_start(sp, coex_cells(sp), sp.tm_ref_k(), 1).unwrap_or_else(|e| die(&format!("start: {e:?}")));
            std::fs::write(&sfile, coex_to_text(&st)).unwrap();
            println!("coexistence slab of {} particles built and relaxed at {} K ({:.0} s)", st.pos.len(), st.tg, t0.elapsed().as_secs_f64());
            st
        }
    };
    let mut last = 0.0f64;
    while st.t_blocks.len() < target {
        if t0.elapsed().as_secs_f64() + 1.3 * last > budget {
            println!("props_gen coex {}: {} of {target} blocks; resume by running again", sp.name(), st.t_blocks.len());
            return;
        }
        let s = Instant::now();
        coex_advance(&mut st, 5).unwrap_or_else(|e| die(&format!("advance: {e:?}")));
        last = s.elapsed().as_secs_f64();
        std::fs::write(&sfile, coex_to_text(&st)).unwrap();
        let k = st.t_blocks.len();
        println!("  blocks {k}: T {:.1} K, P {:.0} atm, solid fraction {:.2}", st.t_blocks[k - 1], st.p_blocks[k - 1], st.f_blocks[k - 1]);
    }
    match coex_result(&st, commit) {
        Ok(row) => {
            print_rows(&[row.clone()]);
            append(&shard, &[row]);
            std::fs::remove_file(&sfile).ok();
        }
        Err(GenRefusal::NotCoexisting { f_min, f_max, t_mean }) => {
            let tg = (t_mean * 10.0).round() / 10.0;
            println!("one phase took over (solid fraction {f_min:.2} to {f_max:.2}, mean T {t_mean:.1} K): restarting from {tg} K with a new seed");
            let st2 = coex_start(sp, coex_cells(sp), tg, st.seed + 1).unwrap_or_else(|e| die(&format!("restart: {e:?}")));
            std::fs::write(&sfile, coex_to_text(&st2)).unwrap();
        }
        Err(e) => die(&format!("{e:?}")),
    }
}

fn merge(m: &HashMap<String, String>) {
    let sdir = Path::new(need(m, "shard-dir"));
    let ddir = Path::new(need(m, "data-dir"));
    let commit = need(m, "commit");
    let mut files: Vec<_> = std::fs::read_dir(sdir).unwrap().filter_map(|e| e.ok()).map(|e| e.path()).filter(|p| p.to_string_lossy().ends_with(".shard.jsonl")).collect();
    files.sort();
    let mut rows: Vec<Row> = Vec::new();
    for f in &files {
        rows.extend(read_shard(f));
    }
    let derived = derived_rows(&rows, commit).unwrap_or_else(|e| die(&format!("{e:?}")));
    rows.extend(derived);
    rows.extend(catalogue_rows().unwrap_or_else(|e| die(&format!("{e:?}"))));
    rows.sort_by(|a, b| {
        (a.species.as_str(), a.property.as_str(), a.kind.as_str(), a.phase.as_str())
            .cmp(&(b.species.as_str(), b.property.as_str(), b.kind.as_str(), b.phase.as_str()))
            .then(a.temp_k.partial_cmp(&b.temp_k).unwrap())
            .then(a.pressure_atm.partial_cmp(&b.pressure_atm).unwrap())
            .then(a.n.cmp(&b.n))
    });
    for w in rows.windows(2) {
        if w[0].id() == w[1].id() && w[0].n == w[1].n && w[0].kind == w[1].kind {
            die(&format!("duplicate row {}", w[0].id()));
        }
    }
    let table = Table::from_rows(rows).unwrap_or_else(|e| die(&format!("{e:?}")));
    let text = table.to_json();
    std::fs::write(ddir.join("props_v1.json"), &text).unwrap();
    std::fs::write(ddir.join("props_v1.manifest.json"), manifest_json(&text)).unwrap();
    let back = Table::load_checked(&std::fs::read_to_string(ddir.join("props_v1.json")).unwrap(), &std::fs::read_to_string(ddir.join("props_v1.manifest.json")).unwrap())
        .unwrap_or_else(|e| die(&format!("reload: {e:?}")));
    println!("merged {} shard files into {} rows; reloaded under the manifest digest", files.len(), back.rows().len());
}

fn main() {
    let mode = std::env::args().nth(1).unwrap_or_else(|| die("usage: props_gen plan|coex|run|merge ..."));
    let m = args();
    match mode.as_str() {
        "run" => run(&m),
        "plan" => planned(&m),
        "coex" => coex(&m),
        "merge" => merge(&m),
        _ => die("usage: props_gen plan|coex|run|merge ..."),
    }
}

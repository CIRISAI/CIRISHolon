//! R22, the command line of `examples/f2r.rs` as a library function, so the tests run each subcommand as the tool
//! runs it and read the manifest it writes. [`run`] takes the arguments (the program's name first) and returns what
//! the tool prints, or the refusal the tool prints before it exits with status 2.
//!
//! ```text
//! f2r logp  --arm X --weights W --text PATH --sha256 HEX --windows RULE --out DIR
//! f2r set   --arm X --weights W --text PATH --sha256 HEX --windows stride:START:STRIDE:COUNT --out DIR [--stages a,b,..]
//! f2r score --arm X --weights W --text PATH --sha256 HEX
//! f2r split --logp DIR
//! f2r table --train PATH --sha256 HEX [--windows SEED:STEPS] --text SCOREPATH --text-sha256 HEX
//! f2r export ... (R52; the flags are in the head of src/exports.rs)
//! ```
//!
//! `split` reads `win.u8`; in a directory without one (a set of `f2r set`) it reads the same 129 bytes a window from
//! `windows.ctx`, a record's bytes 1 to 129, and with both present it refuses when they differ.
//!
//! Every refusal comes before the output directory is made: a refused command leaves no directory behind.

use crate::armio::{self, read_f32, read_text, Manifest, Rule};
use crate::beat::{Arm, Shape};
use crate::split::{self, NAMES};
use crate::{logp, stageset, table, train};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn need(a: &[String], name: &str) -> Result<String, String> {
    arg(a, name).ok_or_else(|| format!("{name} is needed"))
}

fn io<T>(r: std::io::Result<T>) -> Result<T, String> {
    r.map_err(|e| e.to_string())
}

/// The manifest's `stages` member: for each stage its file and how many places the groups stand turned there.
pub fn stages_json(sh: &Shape, stages: &[usize]) -> String {
    let st: Vec<String> = stages
        .iter()
        .map(|&s| format!("{{\"stage\": {s}, \"file\": \"{}\", \"turned\": {}}}", stageset::stage_name(s), stageset::turned(sh, s)))
        .collect();
    format!("[{}]", st.join(", "))
}

/// `--windows SEED:STEPS` of the table subcommand.
pub fn parse_seed_steps(w: &str) -> Result<(u64, usize), String> {
    let bad = || format!("--windows {w}: SEED:STEPS");
    match w.split(':').collect::<Vec<_>>().as_slice() {
        [s, n] => Ok((s.parse::<u64>().map_err(|_| bad())?, n.parse::<usize>().map_err(|_| bad())?)),
        _ => Err(bad()),
    }
}

/// The `N x 129` window bytes of a directory: `win.u8`, or, where it is absent, bytes 1 to 129 of each 130-byte record of
/// `windows.ctx`; with both present they must agree.
pub fn windows_of(dir: &std::path::Path) -> Result<Vec<u8>, String> {
    let wp = dir.join("win.u8");
    let cp = dir.join("windows.ctx");
    let from_ctx = || -> Result<Vec<u8>, String> {
        let c = io(std::fs::read(&cp))?;
        if c.len() % 130 != 0 {
            return Err(format!("{}: {} bytes is not a whole count of 130-byte records", cp.display(), c.len()));
        }
        Ok(c.chunks_exact(130).flat_map(|r| r[1..].iter().copied()).collect())
    };
    match (wp.exists(), cp.exists()) {
        (true, false) => io(std::fs::read(&wp)),
        (false, true) => from_ctx(),
        (true, true) => {
            let w = io(std::fs::read(&wp))?;
            if w != from_ctx()? {
                return Err(format!("{} and {} hold different windows: refused", wp.display(), cp.display()));
            }
            Ok(w)
        }
        (false, false) => Err(format!("{}: neither win.u8 nor windows.ctx", dir.display())),
    }
}

/// Runs one f2r command; `a[0]` is the program's name.
pub fn run(a: &[String]) -> Result<String, String> {
    let mut o = String::new();
    match a.get(1).map(|s| s.as_str()) {
        Some(sub @ ("logp" | "set" | "score")) => {
            let arm = Arm::parse(&need(a, "--arm")?);
            let wpath = PathBuf::from(need(a, "--weights")?);
            let (mut net, wsha) = armio::load_net(arm, &wpath)?;
            let tpath = need(a, "--text")?;
            let tsha = need(a, "--sha256")?;
            let text = read_text(&PathBuf::from(&tpath), &tsha)?;
            if sub == "score" {
                if text.bytes.len() < 20_130 {
                    return Err(format!("the score needs a text of at least 20,130 bytes, given {}", text.bytes.len()));
                }
                let b = train::score(&mut net, &text);
                o.push_str(&format!(
                    "score arm {} weights sha256 {wsha} text sha256 {}: {b:.4} bits a character ({b:.9}) on 400 windows\n",
                    arm.tag(),
                    tsha.to_ascii_lowercase()
                ));
                return Ok(o);
            }
            let rule_s = need(a, "--windows")?;
            let rule = Rule::parse(&rule_s)?;
            let starts = rule.starts(text.bytes.len())?;
            let out = PathBuf::from(need(a, "--out")?);
            let mut man = Manifest {
                command: a.to_vec(),
                arm: Some(arm.tag().to_string()),
                weights: Some((wpath.display().to_string(), wsha)),
                texts: vec![("text".into(), tpath.clone(), tsha.to_ascii_lowercase())],
                windows: rule_s.clone(),
                n: starts.len(),
                extra: vec![("starts_first".into(), format!("{}", starts.first().copied().unwrap_or(0)))],
            };
            if sub == "logp" {
                io(std::fs::create_dir_all(&out))?;
                let r = io(logp::write(&mut net, &text, &starts, &out))?;
                man.extra.push(("files".into(), "[\"win.u8\", \"logp.f32\"]".into()));
                io(man.write(&out))?;
                o.push_str(&format!(
                    "logp arm {} windows {rule_s} N {}: {:.4} bits a character ({:.9}) from logp; {:.4} bits a character ({:.9}) from forward's nats\n",
                    arm.tag(),
                    r.n,
                    r.bits_logp,
                    r.bits_logp,
                    r.bits_forward,
                    r.bits_forward
                ));
            } else {
                let Rule::Stride { start, count, .. } = rule else {
                    return Err("a set's windows are stride:START:STRIDE:COUNT".into());
                };
                let nw = net.shape.n_writes();
                let stages: Vec<usize> = match arg(a, "--stages") {
                    Some(s) => s.split(',').map(|x| x.parse().map_err(|_| format!("stage {x}"))).collect::<Result<_, _>>()?,
                    None => (0..=nw).collect(),
                };
                stageset::check(&net, start, count, &stages)?;
                io(std::fs::create_dir_all(&out))?;
                let r = io(stageset::write(&mut net, &text, &starts, &stages, &out))?;
                man.extra.push(("positions".into(), "128".into()));
                man.extra.push(("width".into(), "192".into()));
                man.extra.push(("stages".into(), stages_json(&net.shape, &stages)));
                io(man.write(&out))?;
                o.push_str(&format!(
                    "set arm {} windows {rule_s} N {} stages {}: {:.4} bits a character from logp\n",
                    arm.tag(),
                    r.n,
                    stages.len(),
                    r.bits_logp
                ));
            }
        }
        Some("split") => {
            let dir = PathBuf::from(need(a, "--logp")?);
            let win = windows_of(&dir)?;
            let lp = read_f32(&dir.join("logp.f32"))?;
            let n = win.len() / 129;
            let s = split::split(&win, &lp, n)?;
            o.push_str(&format!("split {} N {n}: overall {:.4} bits a character over {} predictions\n", dir.display(), s.overall(), s.n));
            for c in 0..3 {
                o.push_str(&format!("  {:<6} {:>9} predictions {:.4} bits a character\n", NAMES[c], s.count[c], s.mean(c)));
            }
        }
        Some("table") => {
            let tp = need(a, "--train")?;
            let tsha = need(a, "--sha256")?;
            let sp = need(a, "--text")?;
            let ssha = need(a, "--text-sha256")?;
            let win = arg(a, "--windows").map(|w| parse_seed_steps(&w)).transpose()?;
            let trn = read_text(&PathBuf::from(&tp), &tsha)?;
            let sc = read_text(&PathBuf::from(&sp), &ssha)?;
            if sc.bytes.len() < 20_130 {
                return Err(format!("the scoring text has fewer than 20,130 bytes: {}", sc.bytes.len()));
            }
            let k = table::k0(&trn, win, &sc);
            let what = match win {
                None => format!("the whole training text, {} pairs", k.tables.n),
                Some((s, n)) => format!("the windows of stream ({s}, \"windows\") in {n} steps, {} pairs", k.tables.n),
            };
            o.push_str(&format!("table K0 counted on {what}; read on the 400 scoring windows of {sp}\n"));
            for (name, r) in [("byte", &k.byte), ("pair", &k.pair)] {
                o.push_str(&format!(
                    "  {name} table: {:.4} bits a character ({:.9}) over {}; inside {:.4} ({}), start {:.4} ({}), other {:.4} ({})\n",
                    r.mean(),
                    r.mean(),
                    r.n,
                    r.class_mean(0),
                    r.count[0],
                    r.class_mean(1),
                    r.count[1],
                    r.class_mean(2),
                    r.count[2]
                ));
            }
        }
        Some("export") => return crate::exports::run(a),
        _ => return Err("usage: f2r logp|set|score|split|table|export (see the head of src/f2rcmd.rs)".into()),
    }
    Ok(o)
}

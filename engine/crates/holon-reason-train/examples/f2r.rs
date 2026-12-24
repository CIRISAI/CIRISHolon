//! R22: the writers and readers of a trained arm. One thread. Every text is given with its sha256 and refused when
//! the digest differs; every output directory gets a `manifest.json`.
//!
//! ```text
//! f2r logp  --arm X --weights W --text PATH --sha256 HEX --windows RULE --out DIR
//! f2r set   --arm X --weights W --text PATH --sha256 HEX --windows stride:START:STRIDE:COUNT --out DIR [--stages a,b,..]
//! f2r score --arm X --weights W --text PATH --sha256 HEX
//! f2r split --logp DIR
//! f2r table --train PATH --sha256 HEX [--windows SEED:STEPS] --text SCOREPATH --text-sha256 HEX
//! ```
//! RULE is `score400`, `stride:START:STRIDE:COUNT` or `train:SEED:FIRST:COUNT` (`src/armio.rs`).

use holon_reason_train::armio::{self, read_f32, read_text, Manifest, Rule};
use holon_reason_train::beat::Arm;
use holon_reason_train::split::{self, NAMES};
use holon_reason_train::table;
use holon_reason_train::{logp, stageset, train};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn need(a: &[String], name: &str) -> String {
    arg(a, name).unwrap_or_else(|| die(&format!("{name} is needed")))
}

fn die(msg: &str) -> ! {
    eprintln!("f2r: {msg}");
    std::process::exit(2)
}

fn ok<T>(r: Result<T, String>) -> T {
    r.unwrap_or_else(|e| die(&e))
}

fn io<T>(r: std::io::Result<T>) -> T {
    r.unwrap_or_else(|e| die(&e.to_string()))
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cmd: Vec<String> = a.clone();
    match a.get(1).map(|s| s.as_str()) {
        Some(sub @ ("logp" | "set" | "score")) => {
            let arm = Arm::parse(&need(&a, "--arm"));
            let wpath = PathBuf::from(need(&a, "--weights"));
            let (mut net, wsha) = ok(armio::load_net(arm, &wpath));
            let tpath = need(&a, "--text");
            let tsha = need(&a, "--sha256");
            let text = ok(read_text(&PathBuf::from(&tpath), &tsha));
            if sub == "score" {
                if text.bytes.len() < 20_130 {
                    die(&format!("the score needs a text of at least 20,130 bytes, given {}", text.bytes.len()));
                }
                let b = train::score(&mut net, &text);
                println!("score arm {} weights sha256 {wsha} text sha256 {tsha}: {b:.4} bits a character ({b:.9}) on 400 windows", arm.tag());
                return;
            }
            let rule_s = need(&a, "--windows");
            let rule = ok(Rule::parse(&rule_s));
            let starts = ok(rule.starts(text.bytes.len()));
            let out = PathBuf::from(need(&a, "--out"));
            io(std::fs::create_dir_all(&out));
            let mut man = Manifest {
                command: cmd,
                arm: Some(arm.tag().to_string()),
                weights: Some((wpath.display().to_string(), wsha)),
                texts: vec![("text".into(), tpath.clone(), tsha.to_ascii_lowercase())],
                windows: rule_s.clone(),
                n: starts.len(),
                extra: vec![("starts_first".into(), format!("{}", starts.first().copied().unwrap_or(0)))],
            };
            if sub == "logp" {
                let r = io(logp::write(&mut net, &text, &starts, &out));
                man.extra.push(("files".into(), "[\"win.u8\", \"logp.f32\"]".into()));
                io(man.write(&out));
                println!(
                    "logp arm {} windows {rule_s} N {}: {:.4} bits a character ({:.9}) from logp; forward's nats {:.4} ({:.9})",
                    arm.tag(),
                    r.n,
                    r.bits_logp,
                    r.bits_logp,
                    r.bits_forward,
                    r.bits_forward
                );
            } else {
                let Rule::Stride { start, count, .. } = rule else { die("a set's windows are stride:START:STRIDE:COUNT") };
                let nw = net.shape.n_writes();
                let stages: Vec<usize> = match arg(&a, "--stages") {
                    Some(s) => s.split(',').map(|x| x.parse().unwrap_or_else(|_| die(&format!("stage {x}")))).collect(),
                    None => (0..=nw).collect(),
                };
                ok(stageset::check(&net, start, count, &stages));
                let r = io(stageset::write(&mut net, &text, &starts, &stages, &out));
                let st: Vec<String> = stages
                    .iter()
                    .map(|&s| {
                        format!(
                            "{{\"stage\": {s}, \"file\": \"{}\", \"turned\": {}}}",
                            stageset::stage_name(s),
                            stageset::turned(&net.shape, s)
                        )
                    })
                    .collect();
                man.extra.push(("positions".into(), "128".into()));
                man.extra.push(("width".into(), "192".into()));
                man.extra.push(("stages".into(), format!("[{}]", st.join(", "))));
                io(man.write(&out));
                println!("set arm {} windows {rule_s} N {} stages {}: {:.4} bits a character from logp", arm.tag(), r.n, stages.len(), r.bits_logp);
            }
        }
        Some("split") => {
            let dir = PathBuf::from(need(&a, "--logp"));
            let win = io(std::fs::read(dir.join("win.u8")));
            let lp = ok(read_f32(&dir.join("logp.f32")));
            let n = win.len() / 129;
            let s = ok(split::split(&win, &lp, n));
            println!("split {} N {n}: overall {:.4} bits a character over {} predictions", dir.display(), s.overall(), s.n);
            for c in 0..3 {
                println!("  {:<6} {:>9} predictions {:.4} bits a character", NAMES[c], s.count[c], s.mean(c));
            }
        }
        Some("table") => {
            let tp = need(&a, "--train");
            let tsha = need(&a, "--sha256");
            let sp = need(&a, "--text");
            let ssha = need(&a, "--text-sha256");
            let trn = ok(read_text(&PathBuf::from(&tp), &tsha));
            let sc = ok(read_text(&PathBuf::from(&sp), &ssha));
            if sc.bytes.len() < 20_130 {
                die("the scoring text has fewer than 20,130 bytes");
            }
            let win = arg(&a, "--windows").map(|w| {
                let p: Vec<&str> = w.split(':').collect();
                match p.as_slice() {
                    [s, n] => (
                        s.parse::<u64>().unwrap_or_else(|_| die("--windows SEED:STEPS")),
                        n.parse::<usize>().unwrap_or_else(|_| die("--windows SEED:STEPS")),
                    ),
                    _ => die("--windows SEED:STEPS"),
                }
            });
            let k = table::k0(&trn, win, &sc);
            let what = match win {
                None => format!("the whole training text, {} pairs", k.tables.n),
                Some((s, n)) => format!("the windows of stream ({s}, \"windows\") in {n} steps, {} pairs", k.tables.n),
            };
            println!("table K0 counted on {what}; read on the 400 scoring windows of {sp}");
            for (name, r) in [("byte", &k.byte), ("pair", &k.pair)] {
                println!(
                    "  {name} table: {:.4} bits a character ({:.9}) over {}; inside {:.4} ({}), start {:.4} ({}), other {:.4} ({})",
                    r.mean(),
                    r.mean(),
                    r.n,
                    r.class_mean(0),
                    r.count[0],
                    r.class_mean(1),
                    r.count[1],
                    r.class_mean(2),
                    r.count[2]
                );
            }
        }
        _ => die("usage: f2r logp|set|score|split|table (see the header of examples/f2r.rs)"),
    }
}

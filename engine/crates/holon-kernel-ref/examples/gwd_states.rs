//! The reasoning tier's reference at the command line (`engine/kernel/briefs/REASON.md`, part 4.1). Its files are the
//! ones of `engine/kernel/reason/SHEET.md`, section 2.
//!
//! `score`: CAL-1's score, to nine decimals.
//! `states`: a set of `N` windows, `N` a multiple of 32: `stage_00.f32` to `stage_12.f32`, or those of `--stages`, and
//! `logp.f32` (natural logarithms), unless `--no-logp`.
//! `remove`: each chart taken out at the stage, its coordinates set to the position means', and the forward run on, over
//! the set's read half or `--windows <first>,<count>`. It prints the sheet's removal lines: the base, a line a
//! chart with its bits a character and its rise (section 7.4), and a summary. The reader's `m2` takes the read half's. With `--out`, each chart's log-probability file `<name>.logp.f32` is written at the
//! set's size, zeros outside the windows run. The set's stage file is resumed from when it is there.
//! `wpe`: the model's position table, a table file of 256 rows of 192 f32.
//! `ds`: the control model's weights, in v6's own file layout.

use holon_kernel_ref::goldworm::sha256;
use holon_kernel_ref::goldworm_dense::*;
use std::path::Path;
use std::time::Instant;

const USAGE: &str = "gwd_states score  <weights> <text>\n\
    gwd_states states <weights> <text> <set dir> <N> [--stages <s,s,..>] [--no-logp]\n\
    gwd_states remove <weights> <text> <set dir> <stage> <posmean> <chart>... [--windows <first>,<count>] [--out <dir>]\n\
    gwd_states wpe <weights> <out>\n\
    gwd_states ds <out.safetensors>\n\
    each takes [--threads <1 to 4>]";
/// TinyStories-valid.txt.
const TEXT: &str = "94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4";

#[derive(Default)]
struct Options {
    plain: Vec<String>,
    stages: Option<Vec<usize>>,
    windows: Option<Vec<usize>>,
    out: Option<String>,
    threads: Option<usize>,
    no_logp: bool,
}

fn read(path: &str) -> Result<Vec<u8>, String> {
    std::fs::read(path).map_err(|e| format!("{path}: {e}"))
}

fn whole(v: &str) -> Result<usize, String> {
    v.parse().map_err(|_| format!("{v} is not a whole number"))
}

fn options(mut args: impl Iterator<Item = String>) -> Result<Options, String> {
    let mut o = Options::default();
    while let Some(a) = args.next() {
        let mut value = || args.next().ok_or(format!("{a} takes a value"));
        let list = |v: String| v.split(',').map(whole).collect::<Result<Vec<_>, _>>();
        match a.as_str() {
            "--stages" => o.stages = Some(list(value()?)?),
            "--windows" => o.windows = Some(list(value()?)?),
            "--out" => o.out = Some(value()?),
            "--threads" => o.threads = Some(whole(&value()?)?),
            "--no-logp" => o.no_logp = true,
            _ if a.starts_with("--") => return Err(USAGE.into()),
            _ => o.plain.push(a),
        }
    }
    Ok(o)
}

fn run(o: &Options) -> Result<(), String> {
    let threads = o.threads.unwrap_or(4);
    let plain: Vec<&str> = o.plain.iter().map(String::as_str).collect();
    let extra = [o.stages.is_some() || o.no_logp, o.windows.is_some() || o.out.is_some()];
    if let (["ds", path], [false, false]) = (&plain[..], extra) {
        let bytes = safetensors(&control());
        std::fs::write(path, &bytes).map_err(|e| format!("{path}: {e}"))?;
        println!("{}  {path}\n{} bytes", sha256(&bytes), bytes.len());
        return Ok(());
    }
    if let (["wpe", weights, path], [false, false]) = (&plain[..], extra) {
        let bytes = Model::from_safetensors(&read(weights)?)?.position_table();
        std::fs::write(path, &bytes).map_err(|e| format!("{path}: {e}"))?;
        println!("{}  {path}\n{} bytes", sha256(&bytes), bytes.len());
        return Ok(());
    }
    let (command, rest) = match &plain[..] {
        ["score", _, _] if extra == [false, false] => ("score", &plain[3..]),
        ["states", _, _, _, _] if !extra[1] => ("states", &plain[3..]),
        ["remove", _, _, _, _, _, _, ..] if !extra[0] => ("remove", &plain[3..]),
        _ => return Err(USAGE.into()),
    };
    let (weights, text) = (read(plain[1])?, read(plain[2])?);
    if sha256(&text) != TEXT {
        return Err(format!("{}: not TinyStories-valid.txt by its sha256", plain[2]));
    }
    let model = Model::from_safetensors(&weights)?;
    let clock = Instant::now();
    match command {
        "score" => {
            let b = score(&model, &text, threads)?;
            println!("{b:.9}");
            eprintln!("{} positions, {:+.3e} from {:.9}, {:.1} s", cal1::POSITIONS, b - cal1::TARGET, cal1::TARGET, clock.elapsed().as_secs_f64());
        }
        "states" => {
            let stages = o.stages.clone().unwrap_or((0..STAGES).collect());
            write_set(&model, &text, Path::new(rest[0]), whole(rest[1])?, &stages, !o.no_logp, threads)?;
            println!("{} windows, stages {stages:?}, logp {}, weights {}, {:.1} s", rest[1], !o.no_logp, sha256(&weights), clock.elapsed().as_secs_f64());
        }
        _ => {
            let (stage, means) = (whole(rest[1])?, read(rest[2])?);
            let range = match o.windows.as_deref() {
                None => None,
                Some(&[first, count]) if first.checked_add(count).is_some() => Some(first..first + count),
                _ => return Err(USAGE.into()),
            };
            let mut charts = Vec::new();
            let mut digests = Vec::new();
            for path in &rest[3..] {
                let bytes = read(path)?;
                let name = Path::new(path).file_name().and_then(|n| n.to_str()).ok_or(format!("{path}: no name"))?;
                let name = name.strip_suffix(".chart").unwrap_or(name);
                digests.push(sha256(&bytes));
                charts.push((name.to_string(), Chart::from_bytes(&bytes).map_err(|e| format!("{path}: {e}"))?));
            }
            let out = o.out.as_deref().map(Path::new);
            let r = remove(&model, &text, Path::new(rest[0]), stage, &position_means(&means)?, &charts, range, out, threads)?;
            print!("{}", removal_lines(stage, &charts, &digests, &r));
            println!(
                "{{\"cmd\":\"remove\",\"kind\":\"summary\",\"first\":{},\"windows\":{},\"resumed\":{},\"weights_sha256\":\"{}\",\"posmean_sha256\":\"{}\",\"seconds\":{}}}",
                r.windows.start, r.windows.len(), r.resumed, sha256(&weights), sha256(&means), real(clock.elapsed().as_secs_f64())
            );
        }
    }
    Ok(())
}

fn main() {
    if let Err(e) = options(std::env::args().skip(1)).and_then(|o| run(&o)) {
        eprintln!("{e}");
        std::process::exit(2);
    }
}

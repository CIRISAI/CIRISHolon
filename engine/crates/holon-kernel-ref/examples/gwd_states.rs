//! The reasoning tier's reference at the command line (`engine/kernel/briefs/REASON.md`, part 4.1).
//!
//! `score <weights> <text>`: CAL-1's score, to nine decimals.
//! `states <weights> <text> <outdir> <first window> <count>`: `stage_00.f32` to `stage_12.f32` (count x 256 x 192) and
//! `logp.f32` (count x 256 x 256, natural logarithms), little-endian f32, window by window.
//! `remove <weights> <text> <chart file> <stage> <first window> <count>`: mean bits a character with the chart
//! removed at the stage. The chart file is little-endian f32: `k` orthonormal rows of 192, then the mean's 192.

use holon_kernel_ref::goldworm_dense::{cal1, in_order, score, window_bits, window_start, Chart, Model, STAGES};
use std::fs::File;
use std::io::{BufWriter, Write};
use std::path::Path;
use std::time::Instant;
use trace_engine::CTX;

const THREADS: usize = 4;
const USAGE: &str = "gwd_states score <weights> <text>\n\
    gwd_states states <weights> <text> <outdir> <first window> <count>\n\
    gwd_states remove <weights> <text> <chart file> <stage> <first window> <count>";

fn read(path: &str) -> Result<Vec<u8>, String> {
    std::fs::read(path).map_err(|e| format!("{path}: {e}"))
}

fn whole(v: &str) -> Result<usize, String> {
    v.parse().map_err(|_| format!("{v} is not a whole number"))
}

fn write_states(model: &Model, text: &[u8], dir: &Path, first: usize, count: usize) -> Result<(), String> {
    if count == 0 || first.checked_add(count).map_or(true, |n| n > 4096) || text.len() != cal1::REGION.1 {
        return Err("the windows are 0 to 4,095 of TinyStories-valid.txt, 19,447,282 bytes".into());
    }
    let io = |e: std::io::Error| format!("{}: {e}", dir.display());
    std::fs::create_dir_all(dir).map_err(io)?;
    let names = (0..STAGES).map(|s| format!("stage_{s:02}.f32")).chain(["logp.f32".to_string()]);
    let mut files = names.map(|n| File::create(dir.join(n)).map(BufWriter::new)).collect::<Result<Vec<_>, _>>().map_err(io)?;
    let mut done = 0;
    while done < count {
        let runs = in_order((count - done).min(64), THREADS, |j| {
            let s = window_start(first + done + j);
            model.forward(&text[s..s + CTX], None)
        });
        done += runs.len();
        for run in &runs {
            for (file, values) in files.iter_mut().zip(run.states.iter().chain([&run.logp])) {
                let bytes: Vec<u8> = values.iter().flat_map(|v| v.to_le_bytes()).collect();
                file.write_all(&bytes).map_err(io)?;
            }
        }
    }
    files.iter_mut().try_for_each(|f| f.flush()).map_err(io)
}

fn run(args: &[&str]) -> Result<(), String> {
    let (command, weights, text, rest) = match args {
        [c, w, t, rest @ ..] => (*c, *w, *t, rest),
        _ => return Err(USAGE.into()),
    };
    if !matches!((command, rest.len()), ("score", 0) | ("states", 3) | ("remove", 4)) {
        return Err(USAGE.into());
    }
    let model = Model::from_safetensors(&read(weights)?)?;
    let text = read(text)?;
    let clock = Instant::now();
    match (command, rest) {
        ("states", [dir, first, count]) => {
            write_states(&model, &text, Path::new(dir), whole(first)?, whole(count)?)?;
            println!("{count} windows from {first}, {STAGES} stages, {:.1} s", clock.elapsed().as_secs_f64());
        }
        ("remove", [chart, stage, first, count]) => {
            let (chart, stage) = (Chart::from_bytes(&read(chart)?)?, whole(stage)?);
            if stage >= STAGES {
                return Err(format!("a stage is 0 to {}", STAGES - 1));
            }
            let (first, count) = (whole(first)?, whole(count)?);
            let b = window_bits(&model, &text, Some((&chart, stage)), first, count, THREADS)?;
            println!("{b:.9} bits a character, {} directions removed at stage {stage}, {count} windows from {first}", chart.k());
        }
        _ => {
            let b = score(&model, &text, THREADS)?;
            println!("{b:.9}");
            eprintln!("{} positions, {:+.3e} from {:.9}, {:.1} s", cal1::POSITIONS, b - cal1::TARGET, cal1::TARGET, clock.elapsed().as_secs_f64());
        }
    }
    Ok(())
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if let Err(e) = run(&args.iter().map(String::as_str).collect::<Vec<_>>()) {
        eprintln!("{e}");
        std::process::exit(2);
    }
}

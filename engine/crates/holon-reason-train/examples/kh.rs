//! R53, line KH of REASON.md part 6.3: the byte's map on a counted table (`src/kh.rs`). One thread.
//!
//! ```text
//! kh tables                                   the three tables counted and cut, their offsets on ORIGIN-1's 400 windows
//!                                             (off/<table>.f64), each table's per-window bits (win/<table>.txt), and
//!                                             "reproduced: yes|no" against KN's printed cells and KR's per-window file
//! kh count                                    the maps' multiply-adds and numbers by kg::KShape against the row's literals
//! kh sweep  --table T --map M [--k K] --range R --seed S --steps N --heldout-steps H [--rates ...]
//! kh train  --table T --map M [--k K] --range R --seed S --steps N --rate X
//! kh score  --tables FILE --table T --rate X [--name NAME] [--line nobar]   (the line starts "KH cell:" or "KH nobar:")
//! kh bar
//! kh place  --tables FILE --table T
//! kh readout --tables FILE --table T          the size of w0 + W c against the table's logarithms at the scoring places
//! ```
//! - `T`: `kn_c5`, `kn_c3` (KN's tables at 5 and 3 bytes of context counted on the first 3,072,000 bytes of
//!   TinyStories-valid, KN's reading) or `kr_c8` (KR's cell: the whole of TinyStories-valid counted at 8 bytes of
//!   context, cut by cost within 4,400,248 bytes, reading K with KQ's place rule).
//! - `M`: `r32` (the factored map at rank 32) or `whole`; `K` defaults to 32.
//! - `R`: `kt` (bytes 3,072,000 on of TinyStories-valid), `train80` (TinyStories-train bytes 0 to 79,999,999, by its
//!   digest), `valid` (the whole of TinyStories-valid).
//! - The start is KG's (stream (`seed`, "kd init")), the windows the trainer's rule on the range (stream (`seed`, "kd
//!   windows")), the held-out windows KG's sweep rule on the range (stream (`seed`, "kd held out")) against the
//!   `16 H` windows of a run of `H` steps.
//! Outputs under `--out DIR` (default /home/user/runs/kh).

use holon_reason_train::armio;
use holon_reason_train::beat::{Arm, V};
use holon_reason_train::data::Text;
use holon_reason_train::kg::{Form, KShape, Kg};
use holon_reason_train::kh::{self, Range, OFF_LEN};
use holon_reason_train::kproc::{self, WIN};
use holon_reason_train::nprune::Kq;
use holon_reason_train::ntable::{self, Mode, NTable, Predict};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{score_starts, T};
use holon_reason_train::{logp, sha256};
use std::path::{Path, PathBuf};
use std::time::Instant;

const VALID: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const TRAIN80: &str = "/home/user/data/tinystories-train-0-80m/TinyStories-train.0-80000000.bin";
const TRAIN80_SHA: &str = "0a679d5a73e30e9c36c0009b1021efdab80e578567a4849425884cfd8a07e3cf";
const WINDOWS: &str = "/home/user/runs/kd/score_windows.u8";
const KN_SCORE: &str = "/home/user/runs/kn/score.txt";
const KR_WIN: &str = "/home/user/runs/kr/win/kr_wholefile_c8_b4400248.txt";
const KR_WIN_SHA: &str = "132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661";
const ARM_A: &str = "/home/user/runs/explore/arm_a.s9.1500.bin";
const OUT: &str = "/home/user/runs/kh";
const FIRST: usize = 3_072_000;
const RATES: &str = "3e-3,1e-2,3e-2,1e-1,2e-1";
const LN2: f64 = std::f64::consts::LN_2;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kh: {msg}");
    std::process::exit(2)
}

fn need(a: &[String], name: &str) -> String {
    arg(a, name).unwrap_or_else(|| die(&format!("{name} is needed")))
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn out_dir(a: &[String]) -> PathBuf {
    let d = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    for s in ["off", "win"] {
        std::fs::create_dir_all(d.join(s)).unwrap_or_else(|e| die(&e.to_string()));
    }
    d
}

/// A counted table and its reading.
enum Table {
    Kn(NTable, usize),
    Kr(Kq),
}

impl Table {
    fn c(&self) -> usize {
        match self {
            Table::Kn(_, c) => *c,
            Table::Kr(k) => k.c,
        }
    }
    fn dist(&self, h: &[u8], out: &mut [f64; 256]) {
        match self {
            Table::Kn(t, c) => t.dist(h, *c, out),
            Table::Kr(k) => k.dist(h, out),
        }
    }
}

const TABLES: [&str; 3] = ["kn_c5", "kn_c3", "kr_c8"];

fn build_table(name: &str, valid: &Text) -> Table {
    let t0 = Instant::now();
    let t = match name {
        "kn_c5" => Table::Kn(ntable::count_mode(valid, Mode::First(FIRST), 5), 5),
        "kn_c3" => Table::Kn(ntable::count_mode(valid, Mode::First(FIRST), 3), 3),
        "kr_c8" => {
            let b = kh::kr_cell(valid).unwrap_or_else(|e| die(&e));
            println!(
                "# kr_c8: files {} + {} = {} bytes; entries {} + {}",
                b.built.first_bytes,
                b.built.plain_bytes,
                b.built.first_bytes + b.built.plain_bytes,
                b.built.kq.entries(),
                b.built.kq.plain.entries(b.built.kq.plain.order())
            );
            Table::Kr(b.built.kq)
        }
        _ => die(&format!("table {name}: kn_c5, kn_c3 or kr_c8")),
    };
    println!("# table {name} counted and read in {:.1} s", t0.elapsed().as_secs_f64());
    t
}

struct Score {
    text: Text,
    starts: Vec<usize>,
}

impl Score {
    fn wins(&self) -> Vec<&[u8]> {
        self.starts.iter().map(|&s| self.text.window(s, WIN)).collect()
    }
}

/// ORIGIN-1's 400 scoring windows, checked against KD's windows file byte for byte.
fn score_windows() -> Score {
    let text = Text::score(Path::new(SCORE));
    let starts: Vec<usize> = score_starts(text.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let mut b = Vec::with_capacity(400 * WIN);
    for &s in &starts {
        b.extend_from_slice(text.window(s, WIN));
    }
    let f = std::fs::read(WINDOWS).unwrap_or_else(|e| die(&format!("{WINDOWS}: {e}")));
    if f != b {
        die(&format!("{WINDOWS} is not the scoring text's 400 windows by train::score_starts"));
    }
    Score { text, starts }
}

fn offsets(t: &Table, text: &[u8], starts: &[usize]) -> Vec<f64> {
    let mut offs = vec![0.0; starts.len() * OFF_LEN];
    let c = t.c();
    let mut d = |h: &[u8], o: &mut [f64; 256]| t.dist(h, o);
    for (i, &s) in starts.iter().enumerate() {
        kh::fill_offsets(text, s, c, &mut d, &mut offs[i * OFF_LEN..(i + 1) * OFF_LEN]).unwrap_or_else(|e| die(&e));
    }
    offs
}

fn f64s_to_bytes(v: &[f64]) -> Vec<u8> {
    let mut b = Vec::with_capacity(8 * v.len());
    for x in v {
        b.extend_from_slice(&x.to_le_bytes());
    }
    b
}

fn load_offsets(dir: &Path, table: &str) -> Vec<f64> {
    let p = dir.join("off").join(format!("{table}.f64"));
    let b = std::fs::read(&p).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
    let want = std::fs::read_to_string(dir.join("off").join(format!("{table}.sha256"))).unwrap_or_else(|e| die(&e.to_string()));
    let got = sha256::hex(&b);
    if got != want.trim() {
        die(&format!("{}: sha256 {got}, recorded {}", p.display(), want.trim()));
    }
    if b.len() != 400 * OFF_LEN * 8 {
        die(&format!("{}: {} bytes", p.display(), b.len()));
    }
    b.chunks_exact(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect()
}

fn shape(a: &[String]) -> KShape {
    let k: usize = arg(a, "--k").map(|v| v.parse().unwrap()).unwrap_or(32);
    let form = match need(a, "--map").as_str() {
        "r32" => Form::Factored(32),
        "whole" => Form::Whole,
        m => die(&format!("map {m}: r32 or whole")),
    };
    // KShape::new refuses k over 32; the no-bar cells at k = 48 and 64 take the shape as written
    if k <= 32 {
        KShape::new(k, form).unwrap_or_else(|e| die(&e))
    } else {
        KShape { k, form }
    }
}

fn map_tag(sh: KShape) -> String {
    match sh.form {
        Form::Factored(r) => format!("k{}_r{r}", sh.k),
        Form::Whole => format!("k{}_whole", sh.k),
    }
}

/// The training text and its range.
fn range_of(name: &str, valid: Text) -> (Text, Range) {
    match name {
        "kt" => {
            let n = valid.bytes.len();
            (valid, Range::new(kh::KT_RANGE.0, kh::KT_RANGE.1, n))
        }
        "valid" => {
            let n = valid.bytes.len();
            (valid, Range::new(0, n, n))
        }
        "train80" => {
            drop(valid);
            let t = Text::named(Path::new(TRAIN80), TRAIN80_SHA).unwrap_or_else(|e| die(&e));
            let n = t.bytes.len();
            assert_eq!((0, n), kh::TRAIN80, "the train file holds bytes 0 to 79,999,999");
            (t, Range::new(kh::TRAIN80.0, kh::TRAIN80.1, n))
        }
        _ => die(&format!("range {name}: kt, valid or train80")),
    }
}

/// A run from KG's start on the range; the offsets of each drawn window filled by the table.
fn run(sh: KShape, seed: u64, steps: usize, rate: f64, table: &Table, text: &Text, rg: Range, mut log: impl FnMut(kproc::Line)) -> Result<Kg, holon_reason_train::kg::NotFinite> {
    let mut t = Kg::init(sh, &mut SplitMix64(stream_seed(seed, "kd init")));
    let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
    let c = table.c();
    let mut d = |h: &[u8], o: &mut [f64; 256]| table.dist(h, o);
    kh::train_off(
        &mut t,
        &kproc::recipe(steps, rate),
        |off| {
            let s = rg.draw(&mut wr);
            kh::fill_offsets(&text.bytes, s, c, &mut d, off).unwrap_or_else(|e| die(&e));
            text.window(s, WIN).to_vec()
        },
        &mut log,
    )?;
    Ok(t)
}

/// Arm (a) at seed 9 on the 400 windows by the log-probability path (`examples/kn.rs`, `arm_read`), for KN's columns.
fn arm_a_win(sc: &Score) -> Vec<f64> {
    let (mut net, _) = armio::load_net(Arm::Beat, Path::new(ARM_A)).unwrap_or_else(|e| die(&e));
    let mut lp = vec![0f32; T * V];
    sc.starts
        .iter()
        .map(|&s| {
            let w = sc.text.window(s, T + 1);
            net.forward(w);
            logp::rows(&net, &mut lp);
            logp::window_nats(w, &lp) / LN2
        })
        .collect()
}

fn commit() -> String {
    std::process::Command::new("git")
        .args(["-C", "/home/user/wt/kh", "rev-parse", "HEAD"])
        .output()
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default()
}

fn read_bits(p: &Path) -> Vec<f64> {
    let s = std::fs::read_to_string(p).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
    let v = kh::read_win_file(&s).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
    if v.len() != 400 {
        die(&format!("{}: {} windows", p.display(), v.len()));
    }
    v
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("tables") => {
            let dir = out_dir(&a);
            let sc = score_windows();
            println!("# the 400 scoring windows equal {WINDOWS} byte for byte (sha256 {})", sha256::hex(&std::fs::read(WINDOWS).unwrap()));
            let valid = Text::valid(Path::new(VALID));
            let wins = sc.wins();
            let arm = arm_a_win(&sc);
            println!("# arm (a) s9 by the log-probability path: {:.9}", avg(&arm));
            let kn_score = std::fs::read_to_string(KN_SCORE).unwrap_or_else(|e| die(&e.to_string()));
            let mut all = true;
            let only = arg(&a, "--only");
            for name in TABLES {
                if only.as_deref().map_or(false, |o| o != name) {
                    continue;
                }
                let t = build_table(name, &valid);
                let t0 = Instant::now();
                let offs = offsets(&t, &sc.text.bytes, &sc.starts);
                let bytes = f64s_to_bytes(&offs);
                let sha = sha256::hex(&bytes);
                let fp = dir.join("off").join(format!("{name}.f64"));
                let sp = dir.join("off").join(format!("{name}.sha256"));
                // a complete offsets file of an earlier run is kept, not made again: the offsets formed now must
                // equal it byte for byte (its recorded digest), else the table is not the one that wrote it
                let kept = std::fs::read_to_string(&sp).ok().map(|x| x.trim().to_string());
                match kept {
                    Some(k) if std::fs::metadata(&fp).map(|m| m.len() as usize == 400 * OFF_LEN * 8).unwrap_or(false) => {
                        let fsha = sha256::hex(&std::fs::read(&fp).unwrap());
                        println!("# {name}: the kept offsets file {} (sha256 {fsha}, recorded {k}); formed again now: {sha}", fp.display());
                        if fsha != k || sha != k {
                            die(&format!("{name}: the offsets formed now are not the kept file"));
                        }
                    }
                    _ => {
                        std::fs::write(&fp, &bytes).unwrap();
                        std::fs::write(&sp, format!("{sha}\n")).unwrap();
                    }
                }
                drop(bytes);
                let tb = kh::table_bits(&offs, &wins);
                std::fs::write(dir.join("win").join(format!("{name}.txt")), kh::win_file(&tb)).unwrap();
                println!(
                    "{name}: offsets {}/off/{name}.f64 ({} bytes, sha256 {sha}) in {:.1} s; table alone {:.10}",
                    dir.display(),
                    400 * OFF_LEN * 8,
                    t0.elapsed().as_secs_f64(),
                    avg(&tb)
                );
                let ok = match &t {
                    Table::Kn(n, c) => {
                        let (m, se, r) = ntable::paired(&arm, &tb);
                        let mine = format!(
                            "first 3072000 bytes\t{c}\t{}\t{}\t{:.4}\t{m:.4}\t{se:.4}\t{r:.2}",
                            n.entries(*c),
                            ntable::packed_size(n, *c),
                            avg(&tb)
                        );
                        let want = kn_score.lines().find(|l| l.starts_with(&format!("first 3072000 bytes\t{c}\t"))).unwrap_or("").to_string();
                        println!("  mine:  {mine}\n  KN's:  {want}");
                        mine == want
                    }
                    Table::Kr(kq) => {
                        // (i) KR's own reader on this table, in KR's format, against KR's pinned file byte for byte
                        let s = kh::kr_record_text(kq, &sc.text.bytes, &sc.starts);
                        let got = sha256::hex(s.as_bytes());
                        std::fs::write(dir.join("win").join("kr_c8_krformat.txt"), &s).unwrap();
                        let file = std::fs::read(KR_WIN).unwrap_or_else(|e| die(&e.to_string()));
                        let fsha = sha256::hex(&file);
                        let one = got == KR_WIN_SHA && fsha == KR_WIN_SHA && s.as_bytes() == file.as_slice();
                        println!("  (i) KR's reader (Kq::window_bits, ntable::mean, KR's format) on KH's table: sha256 {got}; KR's file {fsha} (recorded {KR_WIN_SHA}): {}", if one { "equal byte for byte" } else { "DIFFERENT" });
                        // (ii) the offsets' table alone against the pinned values, each window and the mean
                        let (_, rec) = kh::read_kr_text(std::str::from_utf8(&file).unwrap()).unwrap_or_else(|e| die(&e));
                        let (wi, w, dm, two) = kh::within(&tb, &rec, kh::REPRO_TOL);
                        println!("  (ii) the offsets' table alone against KR's file: largest difference {w:.2e} (window {wi}), means differ by {dm:.2e}, tolerance {:e}: {}", kh::REPRO_TOL, if two { "within" } else { "OUTSIDE" });
                        one && two
                    }
                };
                println!("{name} reproduced: {}", if ok { "yes" } else { "no" });
                all &= ok;
            }
            println!("reproduced: {}", if all { "yes" } else { "no; STOP: no cell is read on a table that is not the record's" });
            if !all {
                std::process::exit(3);
            }
        }
        Some("count") => {
            let lit = [(32usize, Form::Factored(32), 11_296usize, 27_968usize), (32, Form::Whole, 9_216, 278_848), (48, Form::Whole, 14_592, 614_752), (64, Form::Whole, 20_480, 1_081_728)];
            let mut ok = true;
            for (k, form, m, n) in lit {
                let sh = KShape { k, form };
                let good = sh.madds() == m && sh.numbers() == n;
                ok &= good;
                println!("KH count {}: {} multiply-adds a byte, {} numbers; the row's {m} and {n}: {}", map_tag(sh), sh.madds(), sh.numbers(), if good { "equal" } else { "DIFFERENT" });
            }
            if !ok {
                println!("STOP: a literal of the row differs from kg::KShape's count");
                std::process::exit(3);
            }
        }
        Some("sweep") => {
            let sh = shape(&a);
            let tname = need(&a, "--table");
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let hsteps: usize = need(&a, "--heldout-steps").parse().unwrap();
            let rates: Vec<f64> = arg(&a, "--rates").unwrap_or(RATES.into()).split(',').map(|x| x.parse().unwrap()).collect();
            let valid = Text::valid(Path::new(VALID));
            let table = build_table(&tname, &valid);
            let rname = need(&a, "--range");
            let (text, rg) = range_of(&rname, valid);
            let (held, drawn) = rg.heldout(seed, hsteps);
            let wins: Vec<&[u8]> = held.iter().map(|&s| text.window(s, WIN)).collect();
            let offs = offsets(&table, &text.bytes, &held);
            let tb = kh::table_bits(&offs, &wins);
            let tag = format!("{}_{tname}_{rname}", map_tag(sh));
            println!(
                "KH sweep {tag} s{seed}, {steps} steps: 400 held-out windows of [{}, {}) ({drawn} drawn), none sharing a byte with the {} windows of a run of {hsteps} steps; the table alone on them {:.4}",
                rg.lo,
                rg.hi,
                hsteps * 16,
                avg(&tb)
            );
            let mut best = (f64::INFINITY, 0.0);
            for &rate in &rates {
                let t0 = Instant::now();
                match run(sh, seed, steps, rate, &table, &text, rg, |_| {}) {
                    Ok(t) => {
                        let b = avg(&kh::window_bits_off(&t, &wins, &offs));
                        println!("KH sweep {tag} s{seed} rate {rate:e}: sum {b:.4} bits a character on the held-out windows ({:.1} s)", t0.elapsed().as_secs_f64());
                        if b < best.0 {
                            best = (b, rate);
                        }
                    }
                    Err(e) => println!("KH sweep {tag} s{seed} rate {rate:e}: {e}: no cell"),
                }
            }
            println!("KH sweep {tag} s{seed}: rate {:e} has the least bits, {:.4}", best.1, best.0);
        }
        Some("train") => {
            let dir = out_dir(&a);
            let sh = shape(&a);
            let tname = need(&a, "--table");
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let rate: f64 = need(&a, "--rate").parse().unwrap();
            let valid = Text::valid(Path::new(VALID));
            let table = build_table(&tname, &valid);
            let rname = need(&a, "--range");
            let (text, rg) = range_of(&rname, valid);
            let tag = format!("{}_{tname}_{rname}", map_tag(sh));
            println!(
                "KH {tag} s{seed}: {} numbers, {} multiply-adds a byte, {steps} steps at rate {rate:e}, windows of [{}, {})",
                sh.numbers(),
                sh.madds(),
                rg.lo,
                rg.hi
            );
            let t0 = Instant::now();
            let res = run(sh, seed, steps, rate, &table, &text, rg, |(s, bits, norm, secs)| {
                println!("kh {tag} s{seed} rate {rate:e} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s");
            });
            let t = match res {
                Ok(t) => t,
                Err(e) => {
                    println!("{e}: no cell");
                    std::process::exit(4);
                }
            };
            let secs = t0.elapsed().as_secs_f64();
            println!("trained {steps} steps in {secs:.1} s: {:.4} s a step", secs / steps as f64);
            let f = dir.join(format!("kh_{tag}.s{seed}.{steps}.tables"));
            t.save(&f);
            println!("tables: {} sha256 {}", f.display(), sha256::hex(&std::fs::read(&f).unwrap()));
        }
        Some("score") => {
            let dir = out_dir(&a);
            let f = PathBuf::from(need(&a, "--tables"));
            let tname = need(&a, "--table");
            let rate = need(&a, "--rate");
            let b = std::fs::read(&f).unwrap_or_else(|e| die(&format!("{}: {e}", f.display())));
            let t = kh::kg_from_bytes(&b).unwrap_or_else(|e| die(&e));
            let fname = f.file_name().unwrap().to_string_lossy().to_string();
            // kh_<map>_<table>_<range>.s<seed>.<steps>.tables
            let parts: Vec<&str> = fname.trim_end_matches(".tables").rsplitn(3, '.').collect();
            let (steps, seed) = (parts[0].to_string(), parts[1].trim_start_matches('s').to_string());
            if !fname.contains(&format!("_{tname}_")) {
                die(&format!("{fname} is not a cell on {tname}"));
            }
            let sc = score_windows();
            let wins = sc.wins();
            let offs = load_offsets(&dir, &tname);
            let tb = kh::table_bits(&offs, &wins);
            let t0 = Instant::now();
            let sum = kh::window_bits_off(&t, &wins, &offs);
            let name = arg(&a, "--name").unwrap_or(parts[2].trim_start_matches("kh_").to_string() + &format!(".s{seed}.{steps}"));
            std::fs::write(dir.join("win").join(format!("{name}.txt")), kh::win_file(&sum)).unwrap();
            let (m, se, r, _) = kh::bar(&tb, &sum);
            let map = match t.shape.form {
                Form::Factored(rk) => format!("the factored map at r = {rk}, k = {}", t.shape.k),
                Form::Whole => format!("the whole map, k = {}", t.shape.k),
            };
            println!(
                "KH {}: {map} on {tname}: sum {:.10}; table alone {:.10}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}; rate {rate}; steps {steps}; seed {seed}; multiply-adds a byte {}; numbers {}",
                arg(&a, "--line").unwrap_or("cell".into()),
                avg(&sum),
                avg(&tb),
                t.shape.madds(),
                t.shape.numbers()
            );
            println!(
                "# {} sha256 {}; per-window bits {}/win/{name}.txt sha256 {}; scored in {:.1} s",
                f.display(),
                sha256::hex(&b),
                dir.display(),
                sha256::hex(kh::win_file(&sum).as_bytes()),
                t0.elapsed().as_secs_f64()
            );
        }
        Some("bar") => {
            let dir = out_dir(&a);
            let w = dir.join("win");
            let kt = [("kn_c5", "k32_r32_kn_c5_kt.s9.1500"), ("kn_c5", "k32_whole_kn_c5_kt.s9.1500"), ("kn_c3", "k32_r32_kn_c3_kt.s9.1500"), ("kn_c3", "k32_whole_kn_c3_kt.s9.1500")];
            let mut lines = vec![
                format!("# commit {} (lane/kh); the row: REASON.md part 6.3, row KH, commit 6ab01d322", commit()),
                "# command: SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kh/release/examples/kh bar (the cells' per-window files by kh score, the tables' by kh tables)".to_string(),
                "# paired difference: the table's bits less the sum's, window by window, 400 windows of ORIGIN-1's scoring text; se = sample sd (n - 1) over 20".to_string(),
            ];
            let mut best: Option<(f64, String)> = None;
            let mut any = false;
            for (tab, cell) in kt {
                let (tb, sb) = (read_bits(&w.join(format!("{tab}.txt"))), read_bits(&w.join(format!("{cell}.txt"))));
                let (m, se, r, met) = kh::bar(&tb, &sb);
                any |= met;
                let s = format!("{cell}: sum {:.10}; {tab} alone {:.10}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}", avg(&sb), avg(&tb));
                lines.push(format!("# {s}"));
                if best.as_ref().map_or(true, |b| r > b.0) {
                    best = Some((r, s));
                }
            }
            lines.push(format!("KH bar: on KT's tables: {}; bar (ratio over 3 at one of four cells): {}", best.unwrap().1, if any { "MET" } else { "MISSED" }));
            let (tb, sb) = (read_bits(&w.join("kr_c8.txt")), read_bits(&w.join("k32_whole_kr_c8_train80.s9.1500.txt")));
            let (m, se, r, met) = kh::bar(&tb, &sb);
            lines.push(format!(
                "KH bar: on the frontier's table: sum {:.10}; KR's cell alone {:.10}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
                avg(&sb),
                avg(&tb),
                if met { "MET" } else { "MISSED" }
            ));
            let s = lines.join("\n") + "\n";
            print!("{s}");
            std::fs::write(dir.join("bar.txt"), s).unwrap();
        }
        Some("place") => {
            let dir = out_dir(&a);
            let f = PathBuf::from(need(&a, "--tables"));
            let tname = need(&a, "--table");
            let t = kh::kg_from_bytes(&std::fs::read(&f).unwrap()).unwrap_or_else(|e| die(&e));
            let sc = score_windows();
            let wins = sc.wins();
            let offs = load_offsets(&dir, &tname);
            let mut ps = Vec::new();
            let mut pt = Vec::new();
            for (i, w) in wins.iter().enumerate() {
                let o = &offs[i * OFF_LEN..(i + 1) * OFF_LEN];
                ps.push(kh::place_nats_off(&t, w, o).iter().map(|x| x / LN2).collect::<Vec<_>>());
                pt.push(kh::table_place_bits(o, w));
            }
            let (ms, gs) = kh::by_place(&ps);
            let (mt, gt) = kh::by_place(&pt);
            let (bs, bt) = (kh::bands(&ms), kh::bands(&mt));
            let name = f.file_name().unwrap().to_string_lossy().to_string();
            println!("KH place {name}: sum m(1..8) {:.4} m(9..32) {:.4} m(33..64) {:.4} m(65..128) {:.4} G {gs:.4}", bs[0], bs[1], bs[2], bs[3]);
            println!("KH place {tname}: table m(1..8) {:.4} m(9..32) {:.4} m(33..64) {:.4} m(65..128) {:.4} G {gt:.4}", bt[0], bt[1], bt[2], bt[3]);
            println!("KH nobar: G of {name} less {tname}'s G: {:.4} ({gs:.4} less {gt:.4})", gs - gt);
            for p in 0..ms.len() {
                println!("place\t{}\t{:.6}\t{:.6}", p + 1, ms[p], mt[p]);
            }
        }
        Some("readout") => {
            let dir = out_dir(&a);
            let f = PathBuf::from(need(&a, "--tables"));
            let tname = need(&a, "--table");
            let t = kh::kg_from_bytes(&std::fs::read(&f).unwrap()).unwrap_or_else(|e| die(&e));
            let sc = score_windows();
            let wins = sc.wins();
            let offs = load_offsets(&dir, &tname);
            let (mut sa, mut ma, mut so, mut mo, mut n) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0usize);
            let (mut st, mut mt) = (0.0f64, 0.0f64);
            for (i, w) in wins.iter().enumerate() {
                let ro = kh::readouts(&t, w);
                let o = &offs[i * OFF_LEN..(i + 1) * OFF_LEN];
                for p in 0..128 {
                    // the read-out less its mean over the 256 bytes: the soft-max sees only that part
                    let row = &ro[p * 256..(p + 1) * 256];
                    let mean = row.iter().sum::<f64>() / 256.0;
                    for x in 0..256 {
                        let v = (row[x] - mean).abs();
                        sa += v;
                        ma = ma.max(v);
                        so += o[p * 256 + x].abs();
                        mo = mo.max(o[p * 256 + x].abs());
                        n += 1;
                    }
                    let y = w[p + 1] as usize;
                    let v = (row[y] - mean).abs();
                    st += v;
                    mt = mt.max(v);
                }
            }
            println!(
                "KH readout {}: w0 + W c less its mean over the bytes: mean |.| {:.4}, largest {:.4} over 400 x 128 x 256; at the byte that came: mean {:.4}, largest {:.4}; the table's ln p: mean |.| {:.4}, largest {:.4}",
                f.display(),
                sa / n as f64,
                ma,
                st / 51_200.0,
                mt,
                so / n as f64,
                mo
            );
        }
        _ => die("subcommand: tables | count | sweep | train | score | bar | place | readout (see the head of examples/kh.rs)"),
    }
}
